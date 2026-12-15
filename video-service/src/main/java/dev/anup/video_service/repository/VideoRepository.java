package dev.anup.video_service.repository;

import dev.anup.video_service.entity.Video;
import dev.anup.video_service.entity.VideoStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface VideoRepository extends JpaRepository<Video, UUID> {
    Page<Video> findAllByStatus(VideoStatus status, Pageable pageable);
}
