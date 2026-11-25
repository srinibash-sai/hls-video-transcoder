package dev.anup.video_service.dto;

import java.util.Map;
import java.util.UUID;

public record UploadUrlResponse(
        UUID videoId,
        String uploadUrl,
        String objectKey,
        long expiresInSeconds,
        String method,
        Map<String, String> headers) {
}
