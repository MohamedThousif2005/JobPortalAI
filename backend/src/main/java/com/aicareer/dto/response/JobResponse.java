package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class JobResponse {
    private Long id;
    private String title;
    private String description;
    private String requirements;
    private String responsibilities;
    private String location;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String experienceRequired;
    private String employmentType;
    private String skillsRequired;
    private Boolean isActive;
    private Boolean isFeatured;
    private Integer viewsCount;
    private Integer applicationsCount;
    private LocalDate expiryDate;
    private Long companyId;
    private String companyName;
    private String postedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}