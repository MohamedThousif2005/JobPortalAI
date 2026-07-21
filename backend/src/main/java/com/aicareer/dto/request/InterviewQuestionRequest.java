package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InterviewQuestionRequest {
    @NotBlank(message = "Company name is required")
    private String company;
    
    @NotBlank(message = "Role is required")
    private String role;
    
    @NotBlank(message = "Experience level is required")
    private String experience;
    
    private String difficulty = "MEDIUM";
}