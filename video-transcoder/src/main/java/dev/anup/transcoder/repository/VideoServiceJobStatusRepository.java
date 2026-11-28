package dev.anup.transcoder.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.ffmpeg.VideoMetadata;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Component
public class VideoServiceJobStatusRepository implements JobStatusRepository {
    private static final String API_PATH = "/internal/api/v1/videos/";

    private final String baseUrl;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public VideoServiceJobStatusRepository(WorkerProperties properties, ObjectMapper objectMapper) {
        this.baseUrl = properties.getVideoServiceUrl() == null
                ? ""
                : properties.getVideoServiceUrl().replaceAll("/+$", "");
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean isCompleted(String videoId) {
        String response = send(request(videoId, "processing-status")
                .GET()
                .build());
        try {
            var completed = objectMapper.readTree(response).path("completed");
            if (!completed.isBoolean()) {
                throw new IllegalStateException("Video service response is missing boolean 'completed'");
            }
            return completed.booleanValue();
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Video service returned invalid processing status JSON", e);
        }
    }

    @Override
    public void markProcessing(String videoId) {
        send(request(videoId, "status/processing")
                .method("PATCH", HttpRequest.BodyPublishers.noBody())
                .build());
    }

    @Override
    public void markComplete(String videoId, VideoMetadata metadata, String masterPlaylistKey) {
        String body;
        try {
            body = objectMapper.writeValueAsString(new ProcessingCompleteRequest(
                    metadata.durationInSeconds(),
                    metadata.width(),
                    metadata.height(),
                    masterPlaylistKey));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Unable to serialize video completion status", e);
        }
        send(request(videoId, "processing-complete")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build());
    }

    @Override
    public void markFailed(String videoId) {
        send(request(videoId, "status/failed")
                .method("PATCH", HttpRequest.BodyPublishers.noBody())
                .build());
    }

    private HttpRequest.Builder request(String videoId, String operation) {
        if (baseUrl.isBlank()) {
            throw new IllegalStateException("VIDEO_SERVICE_URL is required");
        }
        String encodedVideoId = URLEncoder.encode(videoId, StandardCharsets.UTF_8)
                .replace("+", "%20");
        return HttpRequest.newBuilder(URI.create(baseUrl + API_PATH + encodedVideoId + "/" + operation))
                .timeout(Duration.ofSeconds(15))
                .header("Accept", "application/json");
    }

    private String send(HttpRequest request) {
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Video service request failed with HTTP "
                        + response.statusCode() + " for " + request.uri());
            }
            return response.body();
        } catch (IOException e) {
            throw new IllegalStateException("Unable to call video service at " + request.uri(), e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Video service request interrupted for " + request.uri(), e);
        }
    }

    private record ProcessingCompleteRequest(
            int durationInSeconds,
            int width,
            int height,
            String masterPlaylistKey
    ) {
    }
}
