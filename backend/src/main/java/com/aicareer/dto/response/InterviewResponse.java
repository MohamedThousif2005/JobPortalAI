package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class InterviewResponse {
    private Long id;
    private Long applicationId;
    private String jobTitle;
    private String companyName;
    private String candidateName;
    private String candidateEmail;
    private LocalDateTime scheduledDate;
    private String interviewType;
    private String status;
    private String meetingLink;
    private Integer duration;
    private String feedback;
    private String interviewerName;
    private String interviewerEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}