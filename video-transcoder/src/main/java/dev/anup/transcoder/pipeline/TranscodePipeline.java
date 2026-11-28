package dev.anup.transcoder.pipeline;

import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.ffmpeg.FfmpegService;
import dev.anup.transcoder.ffmpeg.VideoMetadata;
import dev.anup.transcoder.hls.HlsValidator;
import dev.anup.transcoder.repository.JobStatusRepository;
import dev.anup.transcoder.storage.S3ObjectStorage;
import dev.anup.transcoder.workspace.WorkspaceManager;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.eventnotifications.s3.model.S3EventNotification;
import software.amazon.awssdk.eventnotifications.s3.model.S3EventNotificationRecord;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.net.URLDecoder;
import java.nio.file.Paths;

@Service
public class TranscodePipeline {
    private final S3ObjectStorage storage;
    private final FfmpegService ffmpeg;
    private final HlsValidator validator;
    private final WorkspaceManager workspaces;
    private final JobStatusRepository repository;
    private final WorkerProperties properties;

    public TranscodePipeline(S3ObjectStorage storage, FfmpegService ffmpeg,
                             HlsValidator validator, WorkspaceManager workspaces,
                             JobStatusRepository repository, WorkerProperties properties) {
        this.storage = storage;
        this.ffmpeg = ffmpeg;
        this.validator = validator;
        this.workspaces = workspaces;
        this.repository = repository;
        this.properties = properties;
    }

    public void process(S3EventNotification notification) {
        if (notification.getRecords() == null || notification.getRecords().isEmpty()) {
            throw new IllegalArgumentException("S3 event notification has no records");
        }
        S3EventNotificationRecord record = notification.getRecords().getFirst();
        String inputKey = decodeS3Key(record.getS3().getObject().getKey());
        String videoName = videoName(inputKey);
        if (videoName == null || videoName.isBlank()) {
            throw new IllegalArgumentException("Unable to derive video name from S3 object key");
        }

        if (repository.isCompleted(videoName)) {
            return;
        }

        repository.markProcessing(videoName);
        WorkspaceManager.Workspace workspace = workspaces.create(videoName);
        VideoMetadata metadata;
        String masterPlaylistKey = "videos/" + sanitize(videoName) + "/hls/master.m3u8";
        try {
            if (properties.getInputBucket().isBlank()) {
                throw new IllegalStateException("No input bucket configured");
            }
            storage.download(properties.getInputBucket(), inputKey, workspace.input());
            metadata = ffmpeg.probe(workspace.input());
            ffmpeg.transcode(workspace);
            writeMasterPlaylist(workspace.hls());
            validator.validate(workspace.hls());
            if (properties.getOutputBucket().isBlank()) {
                throw new IllegalStateException("No output bucket configured");
            }
            String outputPrefix = "videos/" + sanitize(videoName) + "/hls";
            storage.uploadDirectory(properties.getOutputBucket(), outputPrefix, workspace.hls());
            if (properties.isDeleteSourceAfterSuccess()) {
                storage.delete(properties.getInputBucket(), inputKey);
            }
        } catch (Exception e) {
            try {
                repository.markFailed(videoName);
            } catch (RuntimeException statusException) {
                e.addSuppressed(statusException);
            }
            throw e;
        } finally {
            workspaces.cleanup(workspace);
        }
        repository.markComplete(videoName, metadata, masterPlaylistKey);
    }

    private String sanitize(String value) {
        return value == null ? "unknown" : value.trim().replaceAll("[^A-Za-z0-9._-]", "_");
    }

    private String decodeS3Key(String key) {
        if (key == null) return null;
        return URLDecoder.decode(key.replace("+", "%2B"), StandardCharsets.UTF_8);
    }

    private String videoName(String key) {
        if (key == null) return null;
        String fileName = Paths.get(key.replace('\\', '/')).getFileName().toString();
        int dot = fileName.lastIndexOf('.');
        String name = dot > 0 ? fileName.substring(0, dot) : fileName;
        return sanitize(name);
    }

    private void writeMasterPlaylist(Path hlsRoot) {
        StringBuilder master = new StringBuilder("#EXTM3U\n#EXT-X-VERSION:3\n");
        for (WorkerProperties.Rendition r : properties.getRenditions()) {
            long bandwidth = parseBitrate(r.getVideoBitrate()) + parseBitrate(r.getAudioBitrate());
            master.append("#EXT-X-STREAM-INF:BANDWIDTH=").append(bandwidth)
                    .append(",RESOLUTION=").append(r.getWidth()).append('x').append(r.getHeight())
                    .append(",NAME=\"").append(r.getName()).append("\"\n")
                    .append(r.getName()).append("/index.m3u8\n");
        }
        try {
            Files.writeString(hlsRoot.resolve("master.m3u8"), master, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to write master HLS playlist", e);
        }
    }

    private long parseBitrate(String value) {
        if (value == null) return 0L;
        String lower = value.trim().toLowerCase();
        try {
            if (lower.endsWith("k")) return (long) (Double.parseDouble(lower.substring(0, lower.length() - 1)) * 1000);
            if (lower.endsWith("m")) return (long) (Double.parseDouble(lower.substring(0, lower.length() - 1)) * 1000000);
            return Long.parseLong(lower);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Invalid rendition bitrate: " + value);
        }
    }
}
