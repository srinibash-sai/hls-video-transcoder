package dev.anup.transcoder.repository;

import dev.anup.transcoder.ffmpeg.VideoMetadata;

public interface JobStatusRepository {
    boolean isCompleted(String videoId);

    void markProcessing(String videoId);

    void markComplete(String videoId, VideoMetadata metadata, String masterPlaylistKey);

    void markFailed(String videoId);
}
