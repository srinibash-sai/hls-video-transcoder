package dev.anup.transcoder.repository;

import dev.anup.transcoder.model.TranscodeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class NoOpJobStatusRepository implements JobStatusRepository {
    private static final Logger log = LoggerFactory.getLogger(NoOpJobStatusRepository.class);

    @Override
    public void statusChanged(TranscodeMessage message, String status, String detail) {
        log.debug("Job {} status {} detail={}", message.effectiveJobId(), status, detail);
    }
}
