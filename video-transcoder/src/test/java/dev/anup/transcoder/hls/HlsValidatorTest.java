package dev.anup.transcoder.hls;

import dev.anup.transcoder.config.WorkerProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class HlsValidatorTest {
    @TempDir
    Path tempDir;

    @Test
    void acceptsVodPlaylistWithSegment() throws Exception {
        WorkerProperties properties = properties();
        Path rendition = tempDir.resolve("720p");
        Files.createDirectories(rendition);
        Files.writeString(rendition.resolve("index.m3u8"),
                "#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6,\nsegment_001.ts\n#EXT-X-ENDLIST\n",
                StandardCharsets.UTF_8);

        assertDoesNotThrow(() -> new HlsValidator(properties).validate(tempDir));
    }

    @Test
    void rejectsMissingEndList() throws Exception {
        WorkerProperties properties = properties();
        Path rendition = tempDir.resolve("720p");
        Files.createDirectories(rendition);
        Files.writeString(rendition.resolve("index.m3u8"),
                "#EXTM3U\n#EXTINF:6,\nsegment_001.ts\n",
                StandardCharsets.UTF_8);

        assertThrows(IllegalStateException.class,
                () -> new HlsValidator(properties).validate(tempDir));
    }

    private WorkerProperties properties() {
        WorkerProperties properties = new WorkerProperties();
        WorkerProperties.Rendition rendition = new WorkerProperties.Rendition();
        rendition.setName("720p");
        rendition.setWidth(1280);
        rendition.setHeight(720);
        properties.setRenditions(List.of(rendition));
        return properties;
    }
}
