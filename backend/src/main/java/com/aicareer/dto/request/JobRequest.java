package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class JobRequest {
    
    @NotBlank(message = "Job title is required")
    private String title;
    
    @NotBlank(message = "Job description is required")
    private String description;
    
    private String requirements;
    
    private String responsibilities;
    
    @NotBlank(message = "Location is required")
    private String location;
    
    @Positive(message = "Minimum salary must be positive")
    private BigDecimal salaryMin;
    
    @Positive(message = "Maximum salary must be positive")
    private BigDecimal salaryMax;
    
    @NotBlank(message = "Experience required is required")
    private String experienceRequired;
    
    @NotBlank(message = "Employment type is required")
    private String employmentType;
    
    private String skillsRequired;
    
    @NotNull(message = "Company ID is required")
    private Long companyId;
    
    private Boolean isFeatured = false;
    
    @NotNull(message = "Expiry date is required")
    private LocalDate expiryDate;
}