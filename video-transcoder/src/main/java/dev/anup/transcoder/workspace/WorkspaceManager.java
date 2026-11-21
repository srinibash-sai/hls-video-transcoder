package dev.anup.transcoder.workspace;

import dev.anup.transcoder.config.WorkerProperties;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.*;

@Component
public class WorkspaceManager {
    private final Path base;

    public WorkspaceManager(WorkerProperties properties) {
        this.base = Path.of(properties.getBaseWorkspacePath()).toAbsolutePath().normalize();
    }

    public Workspace create(String jobId) {
        String safeJobId = jobId.replaceAll("[^A-Za-z0-9._-]", "_");
        try {
            Path root = Files.createDirectories(base.resolve(safeJobId));
            return new Workspace(root, root.resolve("input.mp4"), root.resolve("hls"));
        } catch (IOException e) {
            throw new IllegalStateException("Unable to create transcoding workspace", e);
        }
    }

    public void cleanup(Workspace workspace) {
        Path root = workspace.root();
        try (var paths = Files.walk(root)) {
            for (Path path : paths.sorted((a, b) -> b.getNameCount() - a.getNameCount()).toList()) {
                Files.deleteIfExists(path);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Unable to clean workspace " + root, e);
        }
    }

    public record Workspace(Path root, Path input, Path hls) {}
}
