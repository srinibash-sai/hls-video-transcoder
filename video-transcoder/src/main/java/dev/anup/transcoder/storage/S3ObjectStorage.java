package dev.anup.transcoder.storage;

import org.springframework.stereotype.Component;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class S3ObjectStorage {
    private final S3Client s3;

    public S3ObjectStorage(S3Client s3) {
        this.s3 = s3;
    }

    public void download(String bucket, String key, Path destination) {
        try {
            Files.createDirectories(destination.getParent());
            s3.getObject(GetObjectRequest.builder().bucket(bucket).key(key).build(), destination);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to download s3://" + bucket + "/" + key, e);
        }

    }

    public void delete(String bucket, String key) {
        s3.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build());
    }

    public void uploadDirectory(String bucket, String prefix, Path directory) {
        try (var paths = Files.walk(directory)) {
            for (Path file : paths.filter(Files::isRegularFile).toList()) {
                String relative = directory.relativize(file).toString().replace('\\', '/');
                String key = prefix.isBlank() ? relative : prefix + "/" + relative;
                String contentType = file.toString().endsWith(".m3u8") ? "application/vnd.apple.mpegurl"
                        : file.toString().endsWith(".ts") ? "video/mp2t" : "application/octet-stream";
                s3.putObject(PutObjectRequest.builder()
                                .bucket(bucket).key(key).contentType(contentType).build(),
                        RequestBody.fromFile(file));
            }
        } catch (Exception e) {
            throw new IllegalStateException("Unable to upload HLS output to s3://" + bucket + "/" + prefix, e);
        }
    }

}
