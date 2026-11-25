package dev.anup.video_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProcessingCompleteRequest(
        @NotNull @Positive Integer durationInSeconds,
        @NotNull @Positive Integer width,
        @NotNull @Positive Integer height,
        @NotBlank String masterPlaylistKey
) {
}
