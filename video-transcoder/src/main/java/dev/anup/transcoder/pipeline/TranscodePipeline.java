package dev.anup.transcoder.pipeline;

import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.ffmpeg.FfmpegService;
import dev.anup.transcoder.hls.HlsValidator;
import dev.anup.transcoder.model.TranscodeMessage;
import dev.anup.transcoder.repository.JobStatusRepository;
import dev.anup.transcoder.storage.S3ObjectStorage;
import dev.anup.transcoder.workspace.WorkspaceManager;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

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

    public void process(TranscodeMessage message) {
        repository.statusChanged(message, "PROCESSING", null);
        WorkspaceManager.Workspace workspace = workspaces.create(message.effectiveJobId());
        try {
            String inputBucket = firstNonBlank(message.effectiveInputBucket(), properties.getInputBucket());
            if (inputBucket == null) throw new IllegalStateException("No input bucket configured");
            storage.download(inputBucket, message.effectiveInputKey(), workspace.input());
            ffmpeg.probe(workspace.input());
            ffmpeg.transcode(workspace);
            writeMasterPlaylist(workspace.hls());
            validator.validate(workspace.hls());
            String outputBucket = firstNonBlank(message.getOutputBucket(), properties.getOutputBucket());
            if (outputBucket == null) throw new IllegalStateException("No output bucket configured");
            String stagingPrefix = normalize(properties.getStagingPrefix()) + "/"
                    + message.effectiveJobId();
            storage.uploadDirectory(outputBucket, stagingPrefix + "/hls", workspace.hls());
            storage.publishDirectory(outputBucket, stagingPrefix + "/hls", message.effectiveVideoId());
            // TODO: not needed
            if (properties.isDeleteSourceAfterSuccess()) {
                storage.delete(inputBucket, message.effectiveInputKey());
            }
            String publishedPrefix = "videos/" + sanitize(message.effectiveVideoId()) + "/hls";
            repository.statusChanged(message, "SUCCEEDED", "s3://" + outputBucket + "/" + publishedPrefix);
        } catch (Exception e) {
            repository.statusChanged(message, "FAILED", e.getMessage());
            throw e;
        } finally {
            workspaces.cleanup(workspace);
        }
    }

    private String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) return a.trim();
        if (b != null && !b.isBlank()) return b.trim();
        return null;
    }

    private String normalize(String value) {
        if (value == null) return "_staging";
        String result = value.trim();
        while (result.startsWith("/")) result = result.substring(1);
        while (result.endsWith("/")) result = result.substring(0, result.length() - 1);
        return result.isBlank() ? "_staging" : result;
    }

    private String sanitize(String value) {
        return value == null ? "unknown" : value.trim().replaceAll("[^A-Za-z0-9._-]", "_");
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
