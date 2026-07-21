package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ApplicationResponse {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private Long userId;
    private String userName;
    private Long resumeId;
    private String coverLetter;
    private String status;
    private Integer matchScore;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;
}