package com.aicareer.controller;

import com.aicareer.dto.request.LoginRequest;
import com.aicareer.dto.request.RegisterRequest;
import com.aicareer.dto.response.AuthResponse;
import com.aicareer.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
        @Valid @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.ok(authService.register(request));
    }
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
        @Valid @RequestBody LoginRequest request
    ) {
        return ResponseEntity.ok(authService.login(request));
    }
    
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(
        @RequestHeader("Authorization") String refreshToken
    ) {
        return ResponseEntity.ok(authService.refreshToken(refreshToken));
    }
    
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        authService.logout();
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(
        @RequestParam String email
    ) {
        authService.forgotPassword(email);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(
        @RequestParam String token,
        @RequestParam String newPassword
    ) {
        authService.resetPassword(token, newPassword);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/verify-email")
    public ResponseEntity<Void> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.status(302)
            .location(URI.create("http://localhost:5173/login?verified=true"))
            .build();
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<java.util.Map<String, Object>> verifyOtp(
        @RequestParam String email,
        @RequestParam String otp
    ) {
        String msg = authService.verifyOtp(email, otp);
        return ResponseEntity.ok(java.util.Map.of("success", true, "message", msg));
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<java.util.Map<String, Object>> resendOtp(
        @RequestParam String email
    ) {
        String msg = authService.resendOtp(email);
        return ResponseEntity.ok(java.util.Map.of("success", true, "message", msg));
    }
}
