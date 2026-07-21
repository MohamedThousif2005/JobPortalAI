package com.aicareer.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserUpdateRequest {
    
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    private String firstName;
    
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    private String lastName;
    
    @Email(message = "Invalid email format")
    private String email;
    
    @Size(min = 10, max = 15, message = "Invalid phone number")
    private String phone;
    
    private String bio;
    
    private String location;
    
    private String linkedinUrl;
    
    private String githubUrl;
    
    private String profilePictureUrl;
}