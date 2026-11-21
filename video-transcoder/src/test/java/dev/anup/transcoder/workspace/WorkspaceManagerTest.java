package dev.anup.transcoder.workspace;

import dev.anup.transcoder.config.WorkerProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WorkspaceManagerTest {
    @TempDir
    Path tempDir;

    @Test
    void createsAndCleansWorkspace() throws Exception {
        WorkerProperties properties = new WorkerProperties();
        properties.setBaseWorkspacePath(tempDir.toString());
        WorkspaceManager manager = new WorkspaceManager(properties);

        WorkspaceManager.Workspace workspace = manager.create("job/1");
        Files.writeString(workspace.input(), "test");
        assertTrue(Files.exists(workspace.input()));

        manager.cleanup(workspace);
        assertFalse(Files.exists(workspace.root()));
    }
}
