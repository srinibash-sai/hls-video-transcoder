package dev.anup.transcoder.worker;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.model.MessageValidation;
import dev.anup.transcoder.model.TranscodeMessage;
import dev.anup.transcoder.pipeline.TranscodePipeline;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.*;

import java.util.concurrent.*;

@Component
public class SqsWorker implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(SqsWorker.class);
    private final WorkerProperties properties;
    private final SqsClient sqs;
    private final ObjectMapper objectMapper;
    private final MessageValidation validation;
    private final TranscodePipeline pipeline;
    private final ExecutorService executor;
    private final ScheduledExecutorService visibilityExecutor;
    private volatile boolean running = true;

    public SqsWorker(WorkerProperties properties, SqsClient sqs, ObjectMapper objectMapper,
                     MessageValidation validation, TranscodePipeline pipeline) {
        this.properties = properties;
        this.sqs = sqs;
        this.objectMapper = objectMapper;
        this.validation = validation;
        this.pipeline = pipeline;
        int threads = Math.max(1, properties.getMaxConcurrentJobs());
        this.executor = Executors.newFixedThreadPool(threads);
        this.visibilityExecutor = Executors.newScheduledThreadPool(Math.max(1, threads));
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!properties.isEnabled()) {
            log.info("SQS worker disabled");
            return;
        }
        if (properties.getQueueUrl().isBlank()) {
            throw new IllegalStateException("QUEUE_URL is required when worker.enabled=true");
        }
        if (properties.getRegion().isBlank()) {
            throw new IllegalStateException("AWS_REGION is required when worker.enabled=true");
        }
        if (properties.getInputBucket().isBlank()) {
            throw new IllegalStateException("INPUT_BUCKET is required when worker.enabled=true");
        }
        if (properties.getOutputBucket().isBlank()) {
            throw new IllegalStateException("OUTPUT_BUCKET is required when worker.enabled=true");
        }
        Thread.currentThread().setName("sqs-poller");
        log.info("Starting SQS worker for queue {}", properties.getQueueUrl());
        while (running && !Thread.currentThread().isInterrupted()) {
            try {
                ReceiveMessageResponse response = sqs.receiveMessage(ReceiveMessageRequest.builder()
                        .queueUrl(properties.getQueueUrl())
                        .maxNumberOfMessages(Math.max(1, Math.min(10, properties.getMaxMessages())))
                        .waitTimeSeconds(Math.max(0, Math.min(20, properties.getPollWaitSeconds())))
                        .visibilityTimeout(properties.getVisibilityTimeoutSeconds())
                        .build());
                for (Message message : response.messages()) {
                    submit(message);
                }
                if (response.messages().isEmpty() && properties.getPollIntervalMs() > 0) {
                    Thread.sleep(properties.getPollIntervalMs());
                }
            } catch (SqsException e) {
                log.error("SQS receive/poll failure", e);
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                }
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
                break;
            }
        }
    }

    private void submit(Message sqsMessage) {
        Future<?> future = executor.submit(() -> process(sqsMessage));
        if (properties.getVisibilityExtensionIntervalSeconds() > 0) {
            visibilityExecutor.schedule(() ->
                    extendVisibility(sqsMessage, future), properties.getVisibilityExtensionIntervalSeconds(),
                    TimeUnit.SECONDS);
        }
    }

    private void extendVisibility(Message sqsMessage, Future<?> future) {
        if (future.isDone()) return;
        try {
            sqs.changeMessageVisibility(ChangeMessageVisibilityRequest.builder()
                    .queueUrl(properties.getQueueUrl())
                    .receiptHandle(sqsMessage.receiptHandle())
                    .visibilityTimeout(properties.getVisibilityExtensionSeconds())
                    .build());
            visibilityExecutor.schedule(() -> extendVisibility(sqsMessage, future),
                    properties.getVisibilityExtensionIntervalSeconds(), TimeUnit.SECONDS);
        } catch (SqsException e) {
            log.warn("Unable to extend visibility for SQS receipt", e);
        }
    }

    private void process(Message sqsMessage) {
        try {
            TranscodeMessage message = objectMapper.readValue(sqsMessage.body(), TranscodeMessage.class);
            validation.validate(message);
            pipeline.process(message);
            sqs.deleteMessage(DeleteMessageRequest.builder()
                    .queueUrl(properties.getQueueUrl())
                    .receiptHandle(sqsMessage.receiptHandle())
                    .build());
        } catch (Exception e) {
            log.error("Transcoding job failed; SQS message will remain for retry/redrive", e);
        }
    }

    @PreDestroy
    public void shutdown() {
        running = false;
        executor.shutdown();
        visibilityExecutor.shutdown();
        try {
            executor.awaitTermination(30, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
