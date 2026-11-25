package dev.anup.video_service.controller;

import dev.anup.video_service.dto.ProcessingCompleteRequest;
import dev.anup.video_service.dto.ProcessingStatusResponse;
import dev.anup.video_service.service.VideoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/internal/api/v1/videos")
public class InternalVideoController {
    private final VideoService videoService;

    public InternalVideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @PatchMapping("/{videoId}/status/processing")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markProcessing(
            @PathVariable UUID videoId
    ) {
        videoService.markProcessing(videoId);
    }

    @PostMapping("/{videoId}/processing-complete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void completeProcessing(
            @PathVariable UUID videoId,
            @Valid @RequestBody ProcessingCompleteRequest request
    ) {
        videoService.completeProcessing(videoId, request);
    }

    @PatchMapping("/{videoId}/status/failed")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void failProcessing(
            @PathVariable UUID videoId
    ) {
        videoService.failProcessing(videoId);
    }

    @GetMapping("/{videoId}/processing-status")
    public ProcessingStatusResponse getProcessingStatus(
            @PathVariable UUID videoId
    ) {
        return videoService.getProcessingStatus(videoId);
    }
}
