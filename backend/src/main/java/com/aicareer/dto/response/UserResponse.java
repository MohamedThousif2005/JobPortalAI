package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String fullName;
    private String phone;
    private String bio;
    private String location;
    private String linkedinUrl;
    private String githubUrl;
    private String profilePictureUrl;
    private Boolean isActive;
    private Boolean isBlocked;
    private Integer profileCompletion;
    private Set<String> roles;
    private LocalDateTime lastLogin;
    private LocalDateTime createdAt;
    private String status;
    private Boolean approved;
    private Boolean enabled;
    private String rejectionReason;
    private String companyName;
    private String companyWebsite;
    private String industry;
}