package com.aicareer.service;

import com.aicareer.dto.request.LoginRequest;
import com.aicareer.dto.request.RegisterRequest;
import com.aicareer.dto.response.AuthResponse;
import com.aicareer.entity.Role;
import com.aicareer.entity.User;
import com.aicareer.repository.RoleRepository;
import com.aicareer.repository.UserRepository;
import com.aicareer.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Random;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;
    private final com.aicareer.repository.ApprovalStatusRepository approvalStatusRepository;
    private final com.aicareer.repository.RecruiterRepository recruiterRepository;
    private final com.aicareer.repository.JobSeekerRepository jobSeekerRepository;
    
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Check if user exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new com.aicareer.exception.BadRequestException("User already exists with this email");
        }
        
        // Create new user
        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setIsActive(true);
        user.setIsBlocked(false);
        
        // Assign role
        Set<Role> roles = new HashSet<>();
        String roleName = request.getRole() != null ? request.getRole() : "SEEKER";
        Role role = roleRepository.findByName(roleName)
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("Role not found"));
        roles.add(role);
        user.setRoles(roles);
        
        com.aicareer.entity.ApprovalStatus approvedStatus = approvalStatusRepository.findByName("APPROVED")
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("APPROVED approval status not found"));
        user.setStatus(approvedStatus);
        user.setApproved(true);
        // Account stays DISABLED until OTP is verified
        user.setEnabled(false);
        // Generate a 6-digit OTP (expires in 10 minutes)
        String otp = String.format("%06d", new Random().nextInt(1_000_000));
        user.setEmailVerificationToken(otp);
        user.setEmailVerificationTokenExpiry(LocalDateTime.now().plusMinutes(10));
        log.info("GENERATED OTP FOR REGISTRATION OF {}: {}", user.getEmail(), otp);
        
        User savedUser = userRepository.save(user);

        // Link profile
        if ("RECRUITER".equals(roleName)) {
            com.aicareer.entity.Recruiter recruiter = new com.aicareer.entity.Recruiter();
            recruiter.setUser(savedUser);
            recruiter.setCompanyName(request.getCompanyName() != null ? request.getCompanyName() : "Not Specified");
            recruiter.setCompanyWebsite(request.getCompanyWebsite());
            recruiter.setIndustry(request.getIndustry());
            recruiterRepository.save(recruiter);
            savedUser.setRecruiterProfile(recruiter);
        } else if ("SEEKER".equals(roleName)) {
            com.aicareer.entity.JobSeeker seeker = new com.aicareer.entity.JobSeeker();
            seeker.setUser(savedUser);
            jobSeekerRepository.save(seeker);
            savedUser.setJobSeekerProfile(seeker);
        }
        
        // Send OTP email for verification to all roles
        try {
            emailService.sendOtpEmail(savedUser, savedUser.getEmailVerificationToken());
        } catch (Exception e) {
            log.warn("Failed to send OTP email: {}", e.getMessage());
        }
        
        String responseMessage = "OTP sent to your email. Please verify to activate your account.";
            
        return AuthResponse.builder()
            .token(null)
            .refreshToken(null)
            .email(savedUser.getEmail())
            .firstName(savedUser.getFirstName())
            .lastName(savedUser.getLastName())
            .roles(Set.of(roleName))
            .message(responseMessage)
            .build();
    }
    
    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("Invalid email or password"));

        boolean isRecruiter = user.getRoles() != null && user.getRoles().stream()
            .anyMatch(r -> "RECRUITER".equalsIgnoreCase(r.getName()));

        String statusName = user.getStatus() != null ? user.getStatus().getName() : "APPROVED";
        
        if (isRecruiter && "PENDING".equals(statusName)) {
            throw new com.aicareer.exception.BadRequestException("Your recruiter account is waiting for admin approval.");
        } else if (isRecruiter && "REJECTED".equals(statusName)) {
            throw new com.aicareer.exception.BadRequestException("Your recruiter account has been rejected. Please contact support.");
        }

        boolean isEnabled = user.getEnabled() == null || user.getEnabled();
        boolean isActive = user.getIsActive() == null || user.getIsActive();
        boolean isBlocked = Boolean.TRUE.equals(user.getIsBlocked());

        if (!isEnabled && user.getEmailVerificationToken() != null) {
            throw new com.aicareer.exception.BadRequestException(
                "Your account is not verified yet. Please enter the OTP sent to your email.");
        } else if (!isActive || isBlocked || !isEnabled) {
            throw new com.aicareer.exception.BadRequestException("Your account has been disabled. Please contact support.");
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (org.springframework.security.core.AuthenticationException e) {
            log.warn("Authentication failed for user {}: {}", request.getEmail(), e.getMessage());
            throw new com.aicareer.exception.BadRequestException("Invalid email or password");
        }
        
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        // Update last login
        user.setLastLogin(java.time.LocalDateTime.now());
        userRepository.save(user);
        
        String token = jwtTokenProvider.generateToken(authentication);
        String refreshToken = jwtTokenProvider.generateRefreshToken(request.getEmail());
        
        Set<String> roles = new HashSet<>();
        if (user.getRoles() != null) {
            user.getRoles().forEach(role -> roles.add(role.getName()));
        }
        
        return AuthResponse.builder()
            .userId(user.getId())
            .token(token)
            .refreshToken(refreshToken)
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .roles(roles)
            .approvalStatus(statusName)
            .message("Login successful")
            .build();
    }

    
    public AuthResponse refreshToken(String refreshToken) {
        if (refreshToken != null && refreshToken.startsWith("Bearer ")) {
            refreshToken = refreshToken.substring(7);
        }
        
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new RuntimeException("Invalid refresh token");
        }
        
        String email = jwtTokenProvider.extractEmail(refreshToken);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        String statusName = user.getStatus() != null ? user.getStatus().getName() : "PENDING";
        if ("PENDING".equals(statusName)) {
            throw new com.aicareer.exception.BadRequestException("Your recruiter account is waiting for admin approval.");
        } else if ("REJECTED".equals(statusName)) {
            throw new com.aicareer.exception.BadRequestException("Your recruiter account has been rejected. Please contact support.");
        } else if (!user.getIsActive() || user.getIsBlocked() || !user.getEnabled()) {
            throw new com.aicareer.exception.BadRequestException("Your account has been disabled.");
        }
        
        Authentication authentication = new UsernamePasswordAuthenticationToken(
            email, null, user.getAuthorities()
        );
        
        String newToken = jwtTokenProvider.generateToken(authentication);
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(email);
        
        return AuthResponse.builder()
            .token(newToken)
            .refreshToken(newRefreshToken)
            .email(email)
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .message("Token refreshed successfully")
            .build();
    }
    
    public void logout() {
        SecurityContextHolder.clearContext();
    }

    @Transactional
    public String verifyOtp(String email, String otp) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("No account found for this email."));

        if (user.getEnabled()) {
            return "Account is already verified. You can log in.";
        }

        if (user.getEmailVerificationToken() == null || !user.getEmailVerificationToken().equals(otp)) {
            throw new com.aicareer.exception.BadRequestException("Invalid OTP. Please check your email and try again.");
        }

        if (user.getEmailVerificationTokenExpiry() == null
                || LocalDateTime.now().isAfter(user.getEmailVerificationTokenExpiry())) {
            throw new com.aicareer.exception.BadRequestException(
                "OTP has expired. Please request a new one.");
        }

        user.setEnabled(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiry(null);
        userRepository.save(user);

        try {
            emailService.sendWelcomeEmail(user);
        } catch (Exception e) {
            log.warn("Failed to send welcome email after OTP verification: {}", e.getMessage());
        }

        log.info("OTP verified and account activated for: {}", user.getEmail());
        return "Email verified successfully! You can now log in.";
    }

    @Transactional
    public String resendOtp(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("No account found for this email."));

        if (user.getEnabled()) {
            throw new com.aicareer.exception.BadRequestException("Account is already verified.");
        }

        // Regenerate OTP
        String newOtp = String.format("%06d", new Random().nextInt(1_000_000));
        user.setEmailVerificationToken(newOtp);
        user.setEmailVerificationTokenExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        try {
            emailService.sendOtpEmail(user, newOtp);
        } catch (Exception e) {
            log.warn("Failed to resend OTP email: {}", e.getMessage());
        }

        log.info("OTP resent to: {}", user.getEmail());
        return "A new OTP has been sent to your email.";
    }

    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        String resetToken = jwtTokenProvider.generateRefreshToken(email);
        emailService.sendPasswordResetEmail(user, resetToken);
    }
    
    public void resetPassword(String token, String newPassword) {
        if (!jwtTokenProvider.validateToken(token)) {
            throw new RuntimeException("Invalid or expired reset token");
        }
        
        String email = jwtTokenProvider.extractEmail(token);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        
        emailService.sendPasswordChangedEmail(user);
    }

    @Transactional
    public void verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("Invalid verification token"));

        if (user.getEmailVerificationTokenExpiry() == null
                || LocalDateTime.now().isAfter(user.getEmailVerificationTokenExpiry())) {
            throw new com.aicareer.exception.BadRequestException("Verification token has expired");
        }

        user.setEnabled(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiry(null);
        userRepository.save(user);

        try {
            emailService.sendWelcomeEmail(user);
        } catch (Exception e) {
            log.warn("Failed to send welcome email after email verification: {}", e.getMessage());
        }
    }
}