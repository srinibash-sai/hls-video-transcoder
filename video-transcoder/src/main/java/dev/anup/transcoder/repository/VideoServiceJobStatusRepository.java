package dev.anup.transcoder.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.anup.transcoder.config.WorkerProperties;
import dev.anup.transcoder.ffmpeg.VideoMetadata;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class VideoServiceJobStatusRepository implements JobStatusRepository {
    private static final String API_PATH = "/internal/api/v1/videos/";

    private final String baseUrl;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public VideoServiceJobStatusRepository(
            WorkerProperties properties,
            RestClient restClient,
            ObjectMapper objectMapper
    ) {
        this.baseUrl = properties.getVideoServiceUrl() == null
                ? ""
                : properties.getVideoServiceUrl().replaceAll("/+$", "");
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean isCompleted(String videoId) {
        URI uri = requestUri(videoId, "processing-status");
        String response = send(restClient.get().uri(uri), uri);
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
        URI uri = requestUri(videoId, "status/processing");
        send(restClient.patch().uri(uri), uri);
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
        URI uri = requestUri(videoId, "processing-complete");
        send(restClient.post()
                .uri(uri)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body), uri);
    }

    @Override
    public void markFailed(String videoId) {
        URI uri = requestUri(videoId, "status/failed");
        send(restClient.patch().uri(uri), uri);
    }

    private URI requestUri(String videoId, String operation) {
        if (baseUrl.isBlank()) {
            throw new IllegalStateException("VIDEO_SERVICE_URL is required");
        }
        String encodedVideoId = URLEncoder.encode(videoId, StandardCharsets.UTF_8)
                .replace("+", "%20");
        return URI.create(baseUrl + API_PATH + encodedVideoId + "/" + operation);
    }

    private String send(RestClient.RequestHeadersSpec<?> request, URI uri) {
        try {
            var response = request.retrieve().toEntity(String.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new IllegalStateException("Video service request failed with HTTP "
                        + response.getStatusCode().value() + " for " + uri);
            }
            return response.getBody();
        } catch (RestClientResponseException e) {
            throw new IllegalStateException("Video service request failed with HTTP "
                    + e.getStatusCode().value() + " for " + uri, e);
        } catch (RestClientException e) {
            throw new IllegalStateException("Unable to call video service at " + uri, e);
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
