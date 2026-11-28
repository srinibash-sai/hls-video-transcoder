package dev.anup.transcoder.ffmpeg;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.workspace.WorkspaceManager;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Component
public class FfmpegService {
    private final WorkerProperties properties;
    private final ObjectMapper objectMapper;

    public FfmpegService(WorkerProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    public VideoMetadata probe(Path input) {
        String output = run(List.of(properties.getFfprobePath(), "-v", "error", "-show_entries",
                "format=duration:stream=width,height", "-select_streams", "v:0",
                "-of", "json", input.toString()), 2, "ffprobe");
        try {
            JsonNode root = objectMapper.readTree(output);
            double duration = root.path("format").path("duration").asDouble(Double.NaN);
            JsonNode videoStream = root.path("streams").path(0);
            int width = videoStream.path("width").asInt();
            int height = videoStream.path("height").asInt();
            if (!Double.isFinite(duration) || duration <= 0 || duration > Integer.MAX_VALUE
                    || width <= 0 || height <= 0) {
                throw new IllegalStateException("ffprobe returned invalid video metadata");
            }
            return new VideoMetadata(BigDecimal.valueOf(duration).setScale(0, RoundingMode.CEILING).intValue(),
                    width, height);
        } catch (IOException e) {
            throw new FfmpegException("Unable to parse ffprobe metadata", e);
        }
    }

    public void transcode(WorkspaceManager.Workspace workspace) {
        // TODO: not needed
        if (properties.getRenditions() == null || properties.getRenditions().size() != 4) {
            throw new IllegalArgumentException("Exactly four HLS renditions are required");
        }
        List<WorkerProperties.Rendition> renditions = properties.getRenditions();
        boolean hasAudio = hasAudio(workspace.input());
        for (WorkerProperties.Rendition rendition : renditions) {
            if (rendition.getWidth() <= 0 || rendition.getHeight() <= 0
                    || rendition.getName() == null || rendition.getName().isBlank()) {
                throw new IllegalArgumentException("Invalid rendition configuration");
            }
            try {
                Files.createDirectories(workspace.hls().resolve(rendition.getName()));
            } catch (IOException e) {
                throw new FfmpegException("Unable to create rendition directory", e);
            }
            Path renditionDir = workspace.hls().resolve(rendition.getName());
            Path playlist = renditionDir.resolve("index.m3u8");
            Path segments = renditionDir.resolve("segment_%03d.ts");
            int keyframe = properties.getSegmentDurationSeconds() * 30;
            List<String> command = new ArrayList<>(List.of(
                    properties.getFfmpegPath(), "-nostdin", "-v", "error", "-y",
                    "-i", workspace.input().toString(),
                    "-filter_complex",
                    "[0:v]scale=" + rendition.getWidth() + ":" + rendition.getHeight()
                            + ":force_original_aspect_ratio=decrease,"
                            + "pad=" + rendition.getWidth() + ":" + rendition.getHeight()
                            + ":(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p[vout]",
                    "-map", "[vout]",
                    "-c:v", "libx264", "-preset", "veryfast", "-profile:v", "main",
                    "-pix_fmt", "yuv420p", "-b:v", rendition.getVideoBitrate(),
                    "-g", Integer.toString(keyframe), "-keyint_min", Integer.toString(keyframe),
                    "-sc_threshold", "0", "-flags", "+cgop",
                    "-force_key_frames", "expr:gte(t,n_forced*" + properties.getSegmentDurationSeconds() + ")"));
            if (hasAudio) {
                command.addAll(List.of("-map", "0:a:0", "-c:a", "aac", "-b:a", rendition.getAudioBitrate()));
            } else {
                command.add("-an");
            }
            command.addAll(List.of(
                    "-hls_time", Integer.toString(properties.getSegmentDurationSeconds()),
                    "-hls_playlist_type", "vod",
                    "-hls_flags", "independent_segments",
                    "-hls_segment_filename", segments.toString(),
                    "-f", "hls", playlist.toString()));
            run(command, 6, "ffmpeg");
        }
    }

    private boolean hasAudio(Path input) {
        String result = run(List.of(
                properties.getFfprobePath(), "-v", "error", "-select_streams", "a:0",
                "-show_entries", "stream=index", "-of", "csv=p=0", input.toString()),
                2, "ffprobe");
        return result != null && !result.trim().isEmpty();
    }

    private String run(List<String> command, long timeoutHours, String label) {
        ProcessBuilder builder = new ProcessBuilder(command);
        builder.redirectErrorStream(true);
        try {
            Process process = builder.start();
            StringBuilder output = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    if (output.length() < 8192) output.append(line).append('\n');
                }
            }
            if (!process.waitFor(timeoutHours, TimeUnit.HOURS)) {
                process.destroyForcibly();
                throw new FfmpegException(label + " timed out");
            }
            if (process.exitValue() != 0) {
                throw new FfmpegException(label + " failed (exit " + process.exitValue() + "): "
                        + output.toString().trim());
            }
            return output.toString();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new FfmpegException(label + " interrupted", e);
        } catch (IOException e) {
            throw new FfmpegException("Unable to start " + label, e);
        }
    }
}
