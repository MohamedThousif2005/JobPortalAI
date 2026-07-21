package com.aicareer.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompanyRequest {
    
    @NotBlank(message = "Company name is required")
    private String name;
    
    private String description;
    
    private String website;
    
    private String industry;
    
    private String size;
    
    private String location;
    
    private String logoUrl;
}