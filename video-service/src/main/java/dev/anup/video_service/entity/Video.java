package dev.anup.video_service.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Entity
@Table(name = "videos")
public class Video {
    @Id
    private UUID id;

    @Column(nullable = false)
    private String originalFileName;

    @Column(nullable = false, unique = true)
    private String inputS3Key;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VideoStatus status;

    private Integer durationInSeconds;
    private Integer width;
    private Integer height;
    private String masterPlaylistKey;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    protected Video() {
    }

    public Video(
            UUID id,
            String originalFileName,
            String inputS3Key,
            VideoStatus status
    ) {
        this.id = id;
        this.originalFileName = originalFileName;
        this.inputS3Key = inputS3Key;
        this.status = status;
    }

    public void markProcessing() {
        this.status = VideoStatus.PROCESSING;
    }

    public void complete(
            Integer durationInSeconds,
            Integer width,
            Integer height,
            String masterPlaylistKey
    ) {
        this.status = VideoStatus.COMPLETE;
        this.durationInSeconds = durationInSeconds;
        this.width = width;
        this.height = height;
        this.masterPlaylistKey = masterPlaylistKey;
    }

    public void fail() {
        this.status = VideoStatus.FAILED;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

}
