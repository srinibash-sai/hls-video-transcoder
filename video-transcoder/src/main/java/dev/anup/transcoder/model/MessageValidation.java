package dev.anup.transcoder.model;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.stream.Collectors;

@Component
public class MessageValidation {
    private final Validator validator;

    public MessageValidation(Validator validator) {
        this.validator = validator;
    }

    public void validate(TranscodeMessage message) {
        if (message == null) throw new IllegalArgumentException("message: must not be null");
        Set<ConstraintViolation<TranscodeMessage>> violations = validator.validate(message);
        if (message.effectiveJobId() == null) throw new IllegalArgumentException("jobId/eventId/videoId: one identifier is required");
        if (!message.effectiveJobId().matches("^[A-Za-z0-9._-]{1,128}$"))
            throw new IllegalArgumentException("jobId/eventId/videoId: invalid identifier");
        if (message.effectiveInputBucket() == null) throw new IllegalArgumentException("bucket/inputBucket: required");
        if (message.effectiveInputKey() == null) throw new IllegalArgumentException("objectKey/inputKey: required");
        if (!violations.isEmpty()) {
            throw new IllegalArgumentException(violations.stream()
                    .map(v -> v.getPropertyPath() + ": " + v.getMessage())
                    .collect(Collectors.joining(", ")));
        }
    }
}
