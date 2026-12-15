package dev.anup.video_service.service;

import dev.anup.video_service.config.VideoProperties;
import dev.anup.video_service.dto.*;
import dev.anup.video_service.entity.Video;
import dev.anup.video_service.entity.VideoStatus;
import dev.anup.video_service.exception.InvalidRequestException;
import dev.anup.video_service.exception.VideoNotFoundException;
import dev.anup.video_service.repository.VideoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@Service
public class VideoService {
    private static final long MAX_PRESIGNED_URL_EXPIRATION_SECONDS = 7 * 24 * 60 * 60;

    private final VideoRepository videoRepository;
    private final S3Presigner s3Presigner;
    private final VideoProperties properties;

    public VideoService(VideoRepository videoRepository, S3Presigner s3Presigner, VideoProperties properties) {
        this.videoRepository = videoRepository;
        this.s3Presigner = s3Presigner;
        this.properties = properties;
    }

    @Transactional
    public UploadUrlResponse createUploadUrl(CreateUploadUrlRequest request) {
        if (request.fileName().contains("/") || request.fileName().contains("\\")
                || request.fileName().chars().anyMatch(Character::isISOControl)) {
            throw new InvalidRequestException("fileName must be a plain file name");
        }
        if (properties.getInputBucket() == null || properties.getInputBucket().isBlank()) {
            throw new IllegalStateException("INPUT_BUCKET is required");
        }
        long expirationSeconds = properties.getPresignedUrlExpirationSeconds();
        if (expirationSeconds <= 0 || expirationSeconds > MAX_PRESIGNED_URL_EXPIRATION_SECONDS) {
            throw new IllegalStateException("Presigned URL expiration must be between 1 and 604800 seconds");
        }

        UUID videoId = UUID.randomUUID();
        String objectKey = "videos/" + videoId + ".mp4";
        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(properties.getInputBucket())
                .key(objectKey)
                .contentType(request.contentType())
                .build();
        PresignedPutObjectRequest presignedRequest = s3Presigner.presignPutObject(
                PutObjectPresignRequest.builder()
                        .signatureDuration(Duration.ofSeconds(expirationSeconds))
                        .putObjectRequest(putObjectRequest)
                        .build());

        Video video = new Video(
                videoId,
                request.fileName(),
                objectKey,
                VideoStatus.UPLOADING
        );

        videoRepository.save(video);

        return new UploadUrlResponse(
                videoId,
                presignedRequest.url().toString(),
                objectKey,
                expirationSeconds,
                "PUT",
                Map.of("Content-Type", request.contentType()));
    }

    @Transactional
    public void markProcessing(UUID videoId) {
        Video video = findVideo(videoId);

        if (video.getStatus() != VideoStatus.UPLOADING) {
            throw new IllegalStateException(
                    "Video must be in UPLOADING status to start processing"
            );
        }

        video.markProcessing();
    }

    @Transactional
    public void completeProcessing(UUID videoId, ProcessingCompleteRequest request) {

        Video video = findVideo(videoId);

        if (video.getStatus() != VideoStatus.PROCESSING) {
            throw new IllegalStateException(
                    "Video must be in PROCESSING status to complete processing"
            );
        }

        video.complete(
                request.durationInSeconds(),
                request.width(),
                request.height(),
                request.masterPlaylistKey()
        );
    }

    @Transactional
    public void failProcessing(UUID videoId) {

        Video video = findVideo(videoId);

        if (video.getStatus() != VideoStatus.PROCESSING) {
            throw new IllegalStateException(
                    "Video must be in PROCESSING status to fail processing"
            );
        }

        video.fail();
    }

    @Transactional(readOnly = true)
    public VideoResponse getVideo(UUID videoId) {
        return toVideoResponse(findVideo(videoId));
    }

    @Transactional(readOnly = true)
    public VideoStatusResponse getVideoStatus(UUID videoId) {
        Video video = findVideo(videoId);
        return new VideoStatusResponse(
                video.getId(),
                video.getStatus(),
                VideoResponse.toUtcLocalDateTime(video.getUpdatedAt())
        );
    }

    @Transactional(readOnly = true)
    public VideoPageResponse listVideos(VideoStatus status, int page, int size) {
        if (page < 0) {
            throw new InvalidRequestException("page must be zero or greater");
        }
        if (size < 1 || size > 100) {
            throw new InvalidRequestException("size must be between 1 and 100");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
                        .and(Sort.by(Sort.Direction.DESC, "id"))
        );
        Page<Video> videos = videoRepository.findAllByStatus(status, pageable);
        return VideoPageResponse.from(videos.map(this::toVideoResponse));
    }

    public ProcessingStatusResponse getProcessingStatus(UUID videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new VideoNotFoundException(videoId));

        return new ProcessingStatusResponse(
                video.getStatus() == VideoStatus.COMPLETE
        );
    }

    private Video findVideo(UUID videoId) {
        return videoRepository.findById(videoId).orElseThrow(() -> new VideoNotFoundException(videoId));
    }

    private VideoResponse toVideoResponse(Video video) {
        String playbackUrl = null;
        String cloudfrontBaseUrl = properties.getCloudfrontBaseUrl();
        if (video.getStatus() == VideoStatus.COMPLETE
                && video.getMasterPlaylistKey() != null
                && cloudfrontBaseUrl != null
                && !cloudfrontBaseUrl.isBlank()) {
            playbackUrl = cloudfrontBaseUrl.replaceAll("/+$", "")
                    + "/"
                    + video.getMasterPlaylistKey().replaceAll("^/+", "");
        }
        return VideoResponse.from(video, playbackUrl);
    }
}
