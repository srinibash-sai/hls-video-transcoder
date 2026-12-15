package dev.anup.video_service.service;

import dev.anup.video_service.config.VideoProperties;
import dev.anup.video_service.entity.Video;
import dev.anup.video_service.entity.VideoStatus;
import dev.anup.video_service.exception.InvalidRequestException;
import dev.anup.video_service.repository.VideoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class VideoServiceTest {
    private final VideoRepository videoRepository = mock(VideoRepository.class);
    private final VideoProperties properties = new VideoProperties();
    private final VideoService videoService = new VideoService(
            videoRepository,
            mock(S3Presigner.class),
            properties
    );

    @Test
    void getVideoIncludesMetadataAndPublicCloudFrontPlaybackUrlWhenComplete() {
        UUID videoId = UUID.randomUUID();
        Video video = completeVideo(videoId);
        properties.setCloudfrontBaseUrl("https://d123456789.cloudfront.net/");
        when(videoRepository.findById(videoId)).thenReturn(Optional.of(video));

        var response = videoService.getVideo(videoId);

        assertEquals(videoId, response.videoId());
        assertEquals("sample.mp4", response.originalFileName());
        assertEquals(VideoStatus.COMPLETE, response.status());
        assertEquals(120, response.durationInSeconds());
        assertEquals(1920, response.width());
        assertEquals(1080, response.height());
        assertEquals(
                "https://d123456789.cloudfront.net/videos/" + videoId + "/hls/master.m3u8",
                response.playbackUrl()
        );
    }

    @Test
    void getVideoDoesNotIncludePlaybackUrlBeforeProcessingCompletes() {
        UUID videoId = UUID.randomUUID();
        Video video = new Video(videoId, "sample.mp4", "videos/" + videoId + ".mp4", VideoStatus.PROCESSING);
        properties.setCloudfrontBaseUrl("https://d123456789.cloudfront.net");
        when(videoRepository.findById(videoId)).thenReturn(Optional.of(video));

        var response = videoService.getVideo(videoId);

        assertNull(response.playbackUrl());
        assertNull(response.durationInSeconds());
    }

    @Test
    void listVideosReturnsPaginatedResultsForRequestedStatus() {
        UUID videoId = UUID.randomUUID();
        Video video = completeVideo(videoId);
        when(videoRepository.findAllByStatus(
                org.mockito.ArgumentMatchers.eq(VideoStatus.COMPLETE),
                any()
        )).thenReturn(new PageImpl<>(List.of(video), PageRequest.of(0, 20), 1));

        var response = videoService.listVideos(VideoStatus.COMPLETE, 0, 20);

        assertEquals(1, response.content().size());
        assertEquals(videoId, response.content().getFirst().videoId());
        assertEquals(0, response.page());
        assertEquals(20, response.size());
        assertEquals(1, response.totalElements());
        assertEquals(1, response.totalPages());
        verify(videoRepository).findAllByStatus(org.mockito.ArgumentMatchers.eq(VideoStatus.COMPLETE), any());
    }

    @Test
    void listVideosRejectsInvalidPageAndPageSize() {
        assertThrows(InvalidRequestException.class, () -> videoService.listVideos(VideoStatus.COMPLETE, -1, 20));
        assertThrows(InvalidRequestException.class, () -> videoService.listVideos(VideoStatus.COMPLETE, 0, 101));
    }

    private Video completeVideo(UUID videoId) {
        Video video = new Video(videoId, "sample.mp4", "videos/" + videoId + ".mp4", VideoStatus.PROCESSING);
        video.complete(120, 1920, 1080, "videos/" + videoId + "/hls/master.m3u8");
        return video;
    }
}
