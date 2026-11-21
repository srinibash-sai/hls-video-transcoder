package dev.anup.transcoder.model;

import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class MessageValidationTest {
    private final MessageValidation validation =
            new MessageValidation(Validation.buildDefaultValidatorFactory().getValidator());

    @Test
    void acceptsValidMessage() {
        TranscodeMessage message = new TranscodeMessage();
        message.setEventId("job-123");
        message.setBucket("input");
        message.setObjectKey("video/input.mp4");
        assertDoesNotThrow(() -> validation.validate(message));
    }

    @Test
    void rejectsMissingRequiredFields() {
        TranscodeMessage message = new TranscodeMessage();
        assertThrows(IllegalArgumentException.class, () -> validation.validate(message));
    }

    @Test
    void preservesUnknownFields() throws Exception {
        TranscodeMessage message = new com.fasterxml.jackson.databind.ObjectMapper()
                .readValue("{\"eventId\":\"job-1\",\"bucket\":\"input\",\"objectKey\":\"in.mp4\",\"custom\":{\"trace\":\"x\"}}",
                        TranscodeMessage.class);
        assertDoesNotThrow(() -> validation.validate(message));
        org.junit.jupiter.api.Assertions.assertEquals("x",
                ((java.util.Map<?, ?>) message.getUnknownFields().get("custom")).get("trace"));
    }
}
