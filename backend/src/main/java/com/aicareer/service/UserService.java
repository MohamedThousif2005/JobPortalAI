package com.aicareer.service;

import com.aicareer.dto.request.UserUpdateRequest;
import com.aicareer.dto.response.UserResponse;
import com.aicareer.entity.Role;
import com.aicareer.entity.User;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToUserResponse(user);
    }
    
    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToUserResponse(user);
    }
    
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(this::mapToUserResponse)
            .collect(Collectors.toList());
    }
    
    public List<UserResponse> getUsersByRole(String role) {
        return userRepository.findByRole(role).stream()
            .map(this::mapToUserResponse)
            .collect(Collectors.toList());
    }
    
    @Transactional
    public UserResponse updateUser(Long id, UserUpdateRequest request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (request.getFirstName() != null) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            user.setLastName(request.getLastName());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio());
        }
        if (request.getLocation() != null) {
            user.setLocation(request.getLocation());
        }
        if (request.getLinkedinUrl() != null) {
            user.setLinkedinUrl(request.getLinkedinUrl());
        }
        if (request.getGithubUrl() != null) {
            user.setGithubUrl(request.getGithubUrl());
        }
        if (request.getProfilePictureUrl() != null) {
            user.setProfilePictureUrl(request.getProfilePictureUrl());
        }
        
        user = userRepository.save(user);
        return mapToUserResponse(user);
    }
    
    @Transactional
    public void blockUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsBlocked(true);
        userRepository.save(user);
        log.info("User blocked: {}", user.getEmail());
    }
    
    @Transactional
    public void unblockUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsBlocked(false);
        userRepository.save(user);
        log.info("User unblocked: {}", user.getEmail());
    }
    
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(false);
        userRepository.save(user);
        log.info("User deactivated: {}", user.getEmail());
    }
    
    public Long getTotalUserCount() {
        return userRepository.count();
    }
    
    public Long getActiveUserCount() {
        return (long) userRepository.findActiveUsers().size();
    }
    
    public Long getNewUsersCount(java.time.LocalDateTime startDate) {
        return userRepository.countUsersCreatedAfter(startDate);
    }
    
    public UserResponse mapToUserResponse(User user) {
        UserResponse.UserResponseBuilder builder = UserResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .fullName(user.getFullName())
            .phone(user.getPhone())
            .bio(user.getBio())
            .location(user.getLocation())
            .linkedinUrl(user.getLinkedinUrl())
            .githubUrl(user.getGithubUrl())
            .profilePictureUrl(user.getProfilePictureUrl())
            .isActive(user.getIsActive())
            .isBlocked(user.getIsBlocked())
            .profileCompletion(user.getProfileCompletion())
            .roles(user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet()))
            .lastLogin(user.getLastLogin())
            .createdAt(user.getCreatedAt())
            .status(user.getStatus() != null ? user.getStatus().getName() : null)
            .approved(user.getApproved())
            .enabled(user.getEnabled())
            .rejectionReason(user.getRejectionReason());
            
        if (user.getRecruiterProfile() != null) {
            builder.companyName(user.getRecruiterProfile().getCompanyName())
                .companyWebsite(user.getRecruiterProfile().getCompanyWebsite())
                .industry(user.getRecruiterProfile().getIndustry());
        }
        
        return builder.build();
    }
}