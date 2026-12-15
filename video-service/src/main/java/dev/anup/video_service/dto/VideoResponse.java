package dev.anup.video_service.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import dev.anup.video_service.entity.Video;
import dev.anup.video_service.entity.VideoStatus;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

public record VideoResponse(
        UUID videoId,
        String originalFileName,
        VideoStatus status,
        Integer durationInSeconds,
        Integer width,
        Integer height,
        @JsonFormat(pattern = "dd-MM-yyyy HH:mm", timezone = "UTC")
        LocalDateTime createdAt,
        @JsonFormat(pattern = "dd-MM-yyyy HH:mm", timezone = "UTC")
        LocalDateTime updatedAt,
        String playbackUrl
) {

    public static VideoResponse from(Video video, String playbackUrl) {
        return new VideoResponse(
                video.getId(),
                video.getOriginalFileName(),
                video.getStatus(),
                video.getDurationInSeconds(),
                video.getWidth(),
                video.getHeight(),
                toUtcLocalDateTime(video.getCreatedAt()),
                toUtcLocalDateTime(video.getUpdatedAt()),
                playbackUrl
        );
    }

    public static LocalDateTime toUtcLocalDateTime(Instant instant) {
        return instant == null ? null : LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
    }
}
