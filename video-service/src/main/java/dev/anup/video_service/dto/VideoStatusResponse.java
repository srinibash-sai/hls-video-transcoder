package dev.anup.video_service.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import dev.anup.video_service.entity.VideoStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record VideoStatusResponse(
        UUID videoId,
        VideoStatus status,
        @JsonFormat(pattern = "dd-MM-yyyy HH:mm", timezone = "UTC")
        LocalDateTime updatedAt
) {
}
