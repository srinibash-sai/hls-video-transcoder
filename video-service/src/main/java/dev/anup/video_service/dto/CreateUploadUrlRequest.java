package dev.anup.video_service.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CreateUploadUrlRequest(
        @NotBlank @Size(max = 255) String fileName,
        @NotBlank @Pattern(regexp = "^video/[A-Za-z0-9.+-]+$") String contentType,
        @Positive @Max(5L * 1024 * 1024 * 1024) long fileSize
) {
}
