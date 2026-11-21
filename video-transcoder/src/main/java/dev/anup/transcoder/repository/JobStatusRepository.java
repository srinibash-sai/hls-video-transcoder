package dev.anup.transcoder.repository;

import dev.anup.transcoder.model.TranscodeMessage;

public interface JobStatusRepository {
    void statusChanged(TranscodeMessage message, String status, String detail);
}
