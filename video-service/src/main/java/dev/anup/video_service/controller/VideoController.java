package dev.anup.video_service.controller;

import dev.anup.video_service.dto.CreateUploadUrlRequest;
import dev.anup.video_service.dto.UploadUrlResponse;
import dev.anup.video_service.dto.VideoPageResponse;
import dev.anup.video_service.dto.VideoResponse;
import dev.anup.video_service.dto.VideoStatusResponse;
import dev.anup.video_service.entity.VideoStatus;
import dev.anup.video_service.service.VideoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/videos")
public class VideoController {
    private final VideoService videoService;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @PostMapping("/upload-url")
    @ResponseStatus(HttpStatus.CREATED)
    public UploadUrlResponse createUploadUrl(@Valid @RequestBody CreateUploadUrlRequest request) {
        return videoService.createUploadUrl(request);
    }

    @GetMapping("/{videoId}")
    public VideoResponse getVideo(@PathVariable UUID videoId) {
        return videoService.getVideo(videoId);
    }

    @GetMapping("/{videoId}/status")
    public VideoStatusResponse getVideoStatus(@PathVariable UUID videoId) {
        return videoService.getVideoStatus(videoId);
    }

    @GetMapping
    public VideoPageResponse listVideos(
            @RequestParam(defaultValue = "COMPLETE") VideoStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return videoService.listVideos(status, page, size);
    }
}
