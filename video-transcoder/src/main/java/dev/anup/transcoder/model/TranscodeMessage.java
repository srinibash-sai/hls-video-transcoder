package dev.anup.transcoder.model;

import com.fasterxml.jackson.annotation.JsonAnySetter;

import java.util.LinkedHashMap;
import java.util.Map;

public class TranscodeMessage {
    private String eventId;
    private String eventType;
    private String bucket;
    private String objectKey;
    private String videoId;
    private String jobId;
    private String inputBucket;
    private String inputKey;
    private String outputBucket;
    private String outputPrefix;
    private final Map<String, Object> unknownFields = new LinkedHashMap<>();

    @JsonAnySetter
    public void setUnknownField(String name, Object value) {
        unknownFields.put(name, value);
    }

    public Map<String, Object> getUnknownFields() {
        return unknownFields;
    }

    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getBucket() { return bucket; }
    public void setBucket(String bucket) { this.bucket = bucket; }
    public String getObjectKey() { return objectKey; }
    public void setObjectKey(String objectKey) { this.objectKey = objectKey; }
    public String getVideoId() { return videoId; }
    public void setVideoId(String videoId) { this.videoId = videoId; }
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public String getInputBucket() { return inputBucket; }
    public void setInputBucket(String inputBucket) { this.inputBucket = inputBucket; }
    public String getInputKey() { return inputKey; }
    public void setInputKey(String inputKey) { this.inputKey = inputKey; }
    public String getOutputBucket() { return outputBucket; }
    public void setOutputBucket(String outputBucket) { this.outputBucket = outputBucket; }
    public String getOutputPrefix() { return outputPrefix; }
    public void setOutputPrefix(String outputPrefix) { this.outputPrefix = outputPrefix; }

    public String effectiveJobId() {
        String value = firstNonBlank(jobId, eventId, videoId);
        if (value == null) return null;
        return value.replaceAll("[^A-Za-z0-9._-]", "_");
    }

    public String effectiveVideoId() {
        return firstNonBlank(videoId, jobId, eventId);
    }

    public String effectiveInputBucket() {
        return firstNonBlank(bucket, inputBucket);
    }

    public String effectiveInputKey() {
        return firstNonBlank(objectKey, inputKey);
    }

    public String normalizedOutputPrefix() {
        String prefix = outputPrefix == null ? "" : outputPrefix.trim();
        while (prefix.startsWith("/")) prefix = prefix.substring(1);
        while (prefix.endsWith("/")) prefix = prefix.substring(0, prefix.length() - 1);
        return prefix;
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) return value.trim();
        }
        return null;
    }
}
