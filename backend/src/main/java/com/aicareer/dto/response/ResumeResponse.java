package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ResumeResponse {
    private Long id;
    private String fileName;
    private String filePath;
    private Long fileSize;
    private String fileType;
    private Boolean isCurrent;
    private Integer atsScore;
    private String parsedData;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}