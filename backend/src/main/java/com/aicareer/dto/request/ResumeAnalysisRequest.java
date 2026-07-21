package com.aicareer.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ResumeAnalysisRequest {
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
}