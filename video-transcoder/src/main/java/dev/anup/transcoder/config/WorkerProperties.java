package dev.anup.transcoder.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.util.ArrayList;
import java.util.List;

@ConfigurationProperties(prefix = "worker")
public class WorkerProperties {
    private String region = "us-east-1";
    private String queueUrl = "";
    private String awsEndpoint = "";
    private String videoServiceUrl = "";

    private int pollWaitSeconds = 20;
    private int pollIntervalMs = 1000;
    private int maxMessages = 1;
    private int visibilityTimeoutSeconds = 900;
    private int visibilityExtensionSeconds = 1000;
    private int visibilityExtensionIntervalSeconds = 120;
    private int maxConcurrentJobs = 1;
    private String ffmpegPath = "/usr/bin/ffmpeg";
    private String ffprobePath = "/usr/bin/ffprobe";
    private String baseWorkspacePath = "/tmp/transcoder";
    private int segmentDurationSeconds = 4;
    private boolean deleteSourceAfterSuccess;
    private String inputBucket = "";
    private String outputBucket = "";
    private List<Rendition> renditions = new ArrayList<>();

    public static class Rendition {
        private String name;
        private int width;
        private int height;
        private String videoBitrate;
        private String audioBitrate;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public int getWidth() {
            return width;
        }

        public void setWidth(int width) {
            this.width = width;
        }

        public int getHeight() {
            return height;
        }

        public void setHeight(int height) {
            this.height = height;
        }

        public String getVideoBitrate() {
            return videoBitrate;
        }

        public void setVideoBitrate(String videoBitrate) {
            this.videoBitrate = videoBitrate;
        }

        public String getAudioBitrate() {
            return audioBitrate;
        }

        public void setAudioBitrate(String audioBitrate) {
            this.audioBitrate = audioBitrate;
        }
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getQueueUrl() {
        return queueUrl;
    }

    public void setQueueUrl(String queueUrl) {
        this.queueUrl = queueUrl;
    }

    public String getAwsEndpoint() {
        return awsEndpoint;
    }

    public void setAwsEndpoint(String awsEndpoint) {
        this.awsEndpoint = awsEndpoint;
    }

    public String getVideoServiceUrl() {
        return videoServiceUrl;
    }

    public void setVideoServiceUrl(String videoServiceUrl) {
        this.videoServiceUrl = videoServiceUrl;
    }

    public int getPollWaitSeconds() {
        return pollWaitSeconds;
    }

    public void setPollWaitSeconds(int pollWaitSeconds) {
        this.pollWaitSeconds = pollWaitSeconds;
    }

    public int getPollIntervalMs() {
        return pollIntervalMs;
    }

    public void setPollIntervalMs(int pollIntervalMs) {
        this.pollIntervalMs = pollIntervalMs;
    }

    public int getMaxMessages() {
        return maxMessages;
    }

    public void setMaxMessages(int maxMessages) {
        this.maxMessages = maxMessages;
    }

    public int getVisibilityTimeoutSeconds() {
        return visibilityTimeoutSeconds;
    }

    public void setVisibilityTimeoutSeconds(int visibilityTimeoutSeconds) {
        this.visibilityTimeoutSeconds = visibilityTimeoutSeconds;
    }

    public int getVisibilityExtensionSeconds() {
        return visibilityExtensionSeconds;
    }

    public void setVisibilityExtensionSeconds(int visibilityExtensionSeconds) {
        this.visibilityExtensionSeconds = visibilityExtensionSeconds;
    }

    public int getVisibilityExtensionIntervalSeconds() {
        return visibilityExtensionIntervalSeconds;
    }

    public void setVisibilityExtensionIntervalSeconds(int visibilityExtensionIntervalSeconds) {
        this.visibilityExtensionIntervalSeconds = visibilityExtensionIntervalSeconds;
    }

    public int getMaxConcurrentJobs() {
        return maxConcurrentJobs;
    }

    public void setMaxConcurrentJobs(int maxConcurrentJobs) {
        this.maxConcurrentJobs = maxConcurrentJobs;
    }

    public String getFfmpegPath() {
        return ffmpegPath;
    }

    public void setFfmpegPath(String ffmpegPath) {
        this.ffmpegPath = ffmpegPath;
    }

    public String getFfprobePath() {
        return ffprobePath;
    }

    public void setFfprobePath(String ffprobePath) {
        this.ffprobePath = ffprobePath;
    }

    public String getBaseWorkspacePath() {
        return baseWorkspacePath;
    }

    public void setBaseWorkspacePath(String baseWorkspacePath) {
        this.baseWorkspacePath = baseWorkspacePath;
    }

    public int getSegmentDurationSeconds() {
        return segmentDurationSeconds;
    }

    public void setSegmentDurationSeconds(int segmentDurationSeconds) {
        this.segmentDurationSeconds = segmentDurationSeconds;
    }

    public boolean isDeleteSourceAfterSuccess() {
        return deleteSourceAfterSuccess;
    }

    public void setDeleteSourceAfterSuccess(boolean deleteSourceAfterSuccess) {
        this.deleteSourceAfterSuccess = deleteSourceAfterSuccess;
    }

    public String getInputBucket() {
        return inputBucket;
    }

    public void setInputBucket(String inputBucket) {
        this.inputBucket = inputBucket;
    }

    public String getOutputBucket() {
        return outputBucket;
    }

    public void setOutputBucket(String outputBucket) {
        this.outputBucket = outputBucket;
    }

    public List<Rendition> getRenditions() {
        return renditions;
    }

    public void setRenditions(List<Rendition> renditions) {
        this.renditions = renditions;
    }
}
