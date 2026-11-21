package dev.anup.transcoder.hls;

import dev.anup.transcoder.config.WorkerProperties;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class HlsValidator {
    private final WorkerProperties properties;

    public HlsValidator(WorkerProperties properties) {
        this.properties = properties;
    }

    public void validate(Path hlsRoot) {
        if (properties.getRenditions() == null || properties.getRenditions().isEmpty()) {
            throw new IllegalStateException("No HLS renditions configured");
        }
        for (WorkerProperties.Rendition rendition : properties.getRenditions()) {
            Path playlist = hlsRoot.resolve(rendition.getName()).resolve("index.m3u8");
            if (!Files.isRegularFile(playlist)) {
                throw new IllegalStateException("Missing HLS playlist: " + playlist);
            }
            try {
                String content = Files.readString(playlist, StandardCharsets.UTF_8);
                if (!content.contains("#EXTM3U") || !content.contains("#EXT-X-ENDLIST")) {
                    throw new IllegalStateException("Invalid HLS playlist: " + playlist);
                }
                boolean hasSegment = content.lines().anyMatch(line -> line.endsWith(".ts"));
                if (!hasSegment) {
                    throw new IllegalStateException("HLS playlist contains no segments: " + playlist);
                }
            } catch (IOException e) {
                throw new IllegalStateException("Unable to read HLS playlist: " + playlist, e);
            }
        }
    }
}
