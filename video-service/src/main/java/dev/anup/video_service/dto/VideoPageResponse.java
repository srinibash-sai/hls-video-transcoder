package dev.anup.video_service.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record VideoPageResponse(
        List<VideoResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
    public static VideoPageResponse from(Page<VideoResponse> videos) {
        return new VideoPageResponse(
                videos.getContent(),
                videos.getNumber(),
                videos.getSize(),
                videos.getTotalElements(),
                videos.getTotalPages()
        );
    }
}
