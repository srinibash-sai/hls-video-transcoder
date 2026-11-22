package dev.anup.transcoder.repository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class NoOpJobStatusRepository implements JobStatusRepository {
    private static final Logger log = LoggerFactory.getLogger(NoOpJobStatusRepository.class);

    @Override
    public void statusChanged(String videoName, String status, String detail) {
        log.debug("Video {} status {} detail={}", videoName, status, detail);
    }
}
