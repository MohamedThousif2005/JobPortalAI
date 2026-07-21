package com.aicareer.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class JobMatchRequest {
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
    
    @NotNull(message = "Job ID is required")
    private Long jobId;
}