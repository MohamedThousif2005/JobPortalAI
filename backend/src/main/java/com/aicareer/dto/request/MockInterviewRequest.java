package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MockInterviewRequest {
    // Optional: if provided, links evaluation to an existing session
    private Long sessionId;

    @NotBlank(message = "Question is required")
    private String question;

    @NotBlank(message = "Answer is required")
    private String answer;

    // Optional context fields for standalone evaluation (no session required)
    private String jobTitle;
    private String experienceLevel;
}