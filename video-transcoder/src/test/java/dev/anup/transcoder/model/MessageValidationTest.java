package dev.anup.transcoder.model;

import org.junit.jupiter.api.Test;
import software.amazon.awssdk.eventnotifications.s3.model.S3EventNotification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MessageValidationTest {
    void acceptsRawS3EventNotification() {
        String payload = """
                {
                  "Records": [{
                    "eventTime": "2026-11-22T11:24:42.242Z",
                    "eventName": "ObjectCreated:Put",
                    "s3": {
                      "bucket": {"name": "s3-presigned-upload"},
                      "object": {"key": "uploads/example.mp4", "sequencer": "0055AED6", "size": 104857600}
                    }
                  }]
                }
                """;

        S3EventNotification notification = S3EventNotification.fromJson(payload);
        assertEquals(1, notification.getRecords().size());
        assertEquals("s3-presigned-upload",
                notification.getRecords().get(0).getS3().getBucket().getName());
        assertEquals("uploads/example.mp4",
                notification.getRecords().get(0).getS3().getObject().getKey());
    }

    @Test
    void rejectsTestEventAsHavingNoRecords() {
        String payload = """
                {
                  "Service": "Amazon S3",
                  "Event": "s3:TestEvent",
                  "Time": "2026-11-22T15:02:11.038Z"
                }
                """;

        S3EventNotification notification = S3EventNotification.fromJson(payload);
        assertTrue(notification.getRecords() == null || notification.getRecords().isEmpty());
    }
}
