package dev.anup.video_service.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Setter
@Getter
@ConfigurationProperties(prefix = "video")
public class VideoProperties {
    private String region;
    private String inputBucket;
    private long presignedUrlExpirationSeconds;
    private String awsEndpoint;
    private String cloudfrontBaseUrl;
}
