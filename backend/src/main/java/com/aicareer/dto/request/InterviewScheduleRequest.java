package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InterviewScheduleRequest {
    
    @NotNull(message = "Application ID is required")
    private Long applicationId;
    
    @NotBlank(message = "Scheduled date is required")
    private String scheduledDate;
    
    @NotBlank(message = "Interview type is required")
    private String interviewType;
    
    private Integer duration;
    
    private String meetingLink;
    
    private String interviewerName;
    
    private String interviewerEmail;
}