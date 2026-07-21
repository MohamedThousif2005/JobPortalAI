package com.aicareer.service;

import com.aicareer.dto.response.UserResponse;
import com.aicareer.entity.ApprovalStatus;
import com.aicareer.entity.User;
import com.aicareer.repository.ApprovalStatusRepository;
import com.aicareer.repository.CompanyRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private final UserRepository userRepository;
    private final ApprovalStatusRepository approvalStatusRepository;
    private final CompanyRepository companyRepository;
    private final UserService userService;
    private final EmailService emailService;

    public List<UserResponse> getPendingRegistrations() {
        ApprovalStatus pendingStatus = approvalStatusRepository.findByName("PENDING")
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("PENDING approval status not found"));
        return userRepository.findByStatus(pendingStatus).stream()
            .map(userService::mapToUserResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public void approveRegistration(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new com.aicareer.exception.ResourceNotFoundException("User not found with id: " + id));

        ApprovalStatus approvedStatus = approvalStatusRepository.findByName("APPROVED")
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("APPROVED status not found"));

        user.setStatus(approvedStatus);
        user.setApproved(true);
        user.setEnabled(true);
        user.setIsActive(true);
        
        String adminName = "ADMIN";
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            adminName = auth.getName();
        }
        user.setApprovedBy(adminName);
        user.setApprovedAt(java.time.LocalDateTime.now());

        userRepository.save(user);
        log.info("Admin approved registration for user: {}", user.getEmail());
        
        try {
            emailService.sendRecruiterApprovalEmail(user);
        } catch (Exception e) {
            log.error("Failed to send approval email for recruiter {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Transactional
    public void rejectRegistration(Long id, String reason) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new com.aicareer.exception.ResourceNotFoundException("User not found with id: " + id));

        ApprovalStatus rejectedStatus = approvalStatusRepository.findByName("REJECTED")
            .orElseThrow(() -> new com.aicareer.exception.BadRequestException("REJECTED status not found"));

        user.setStatus(rejectedStatus);
        user.setApproved(false);
        user.setEnabled(false);
        user.setRejectionReason(reason);
        
        String adminName = "ADMIN";
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            adminName = auth.getName();
        }
        user.setApprovedBy(adminName);
        user.setApprovedAt(java.time.LocalDateTime.now());

        userRepository.save(user);
        log.info("Admin rejected registration for user: {}. Reason: {}", user.getEmail(), reason);
        
        try {
            emailService.sendRecruiterRejectionEmail(user, reason);
        } catch (Exception e) {
            log.error("Failed to send rejection email for recruiter {}: {}", user.getEmail(), e.getMessage());
        }
    }

    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();

        ApprovalStatus pendingStatus = approvalStatusRepository.findByName("PENDING").orElse(null);
        ApprovalStatus approvedStatus = approvalStatusRepository.findByName("APPROVED").orElse(null);
        ApprovalStatus rejectedStatus = approvalStatusRepository.findByName("REJECTED").orElse(null);

        long pending = pendingStatus != null ? userRepository.countByStatus(pendingStatus) : 0;
        long approved = approvedStatus != null ? userRepository.countByStatus(approvedStatus) : 0;
        long rejected = rejectedStatus != null ? userRepository.countByStatus(rejectedStatus) : 0;

        long recruiters = userRepository.findByRole("RECRUITER").size();
        long seekers = userRepository.findByRole("SEEKER").size();
        long companies = companyRepository.count();

        stats.put("pendingRegistrations", pending);
        stats.put("approvedUsers", approved);
        stats.put("rejectedUsers", rejected);
        stats.put("recruitersCount", recruiters);
        stats.put("jobSeekersCount", seekers);
        stats.put("companiesCount", companies);
        stats.put("totalUsers", userRepository.count());

        return stats;
    }
}
