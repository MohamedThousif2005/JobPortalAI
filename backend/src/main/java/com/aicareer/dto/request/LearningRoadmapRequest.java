package com.aicareer.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class LearningRoadmapRequest {
    @NotBlank(message = "Skill/Technology is required")
    private String skill;

    @NotNull(message = "Duration is required")
    @Min(value = 30, message = "Duration must be at least 30 days")
    @Max(value = 120, message = "Duration cannot exceed 120 days")
    private Integer duration;

    @NotBlank(message = "Current skill level is required")
    private String currentSkillLevel;

    @NotNull(message = "Daily study hours are required")
    @Min(value = 1, message = "Study hours must be at least 1 hour")
    @Max(value = 24, message = "Study hours cannot exceed 24 hours")
    private Integer dailyStudyHours;

    @NotBlank(message = "Learning goal is required")
    private String learningGoal;

    private String targetCompany;
}
