package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.Set;

@Data
@Builder
public class AuthResponse {
    private Long userId;
    private String token;
    private String refreshToken;
    private String email;
    private String firstName;
    private String lastName;
    private Set<String> roles;
    private String message;
    private String approvalStatus;
}