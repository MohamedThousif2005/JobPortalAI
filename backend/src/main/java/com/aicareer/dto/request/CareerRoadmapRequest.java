package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CareerRoadmapRequest {
    @NotBlank(message = "Current skills are required")
    private String currentSkills;
    
    @NotBlank(message = "Target job is required")
    private String targetJob;
    
    @NotBlank(message = "Timeframe is required")
    private String timeframe;
}