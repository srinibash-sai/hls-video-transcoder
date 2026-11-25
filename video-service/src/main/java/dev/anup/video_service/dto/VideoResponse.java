package dev.anup.video_service.dto;

import dev.anup.video_service.entity.Video;
import dev.anup.video_service.entity.VideoStatus;

import java.time.Instant;
import java.util.UUID;

public record VideoResponse(
        UUID videoId,
        String originalFileName,
        VideoStatus status
) {

    public static VideoResponse from(Video video) {
        return new VideoResponse(
                video.getId(),
                video.getOriginalFileName(),
                video.getStatus()
                );
    }
}
