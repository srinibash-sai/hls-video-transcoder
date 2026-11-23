package dev.anup.transcoder.config;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.URI;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3ClientBuilder;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.SqsClientBuilder;

@Configuration
public class AwsConfig {
    @Bean
    ObjectMapper objectMapper() {
        return new ObjectMapper();
    }

    @Bean
    S3Client s3Client(WorkerProperties properties) {
         S3ClientBuilder builder = S3Client.builder()
                .region(Region.of(properties.getRegion()))
                .credentialsProvider(DefaultCredentialsProvider.builder().build());

        if (properties.getAwsEndpoint() != null && !properties.getAwsEndpoint().isBlank()) {

            builder.endpointOverride(
                URI.create(properties.getAwsEndpoint())
            );

            builder.serviceConfiguration(
                S3Configuration.builder()
                        .pathStyleAccessEnabled(true)
                        .build()
            );
        }

        return builder.build();
    }

    @Bean
    SqsClient sqsClient(WorkerProperties properties) {
        SqsClientBuilder builder = SqsClient.builder()
                .region(Region.of(properties.getRegion()))
                .credentialsProvider(DefaultCredentialsProvider.builder().build());

        if (properties.getAwsEndpoint() != null && !properties.getAwsEndpoint().isBlank()) {
            builder.endpointOverride(
                    URI.create(properties.getAwsEndpoint())
            );
        }

        return builder.build();
    }
}
