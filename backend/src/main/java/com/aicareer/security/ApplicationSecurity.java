package com.aicareer.security;

import com.aicareer.entity.Application;
import com.aicareer.repository.ApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component("applicationSecurity")
@RequiredArgsConstructor
public class ApplicationSecurity {
    
    private final ApplicationRepository applicationRepository;
    
    public boolean canViewApplication(Long applicationId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        
        String email = authentication.getName();
        Application application = applicationRepository.findById(applicationId).orElse(null);
        if (application == null) {
            return false;
        }
        
        // Check if user is admin
        boolean isAdmin = authentication.getAuthorities().stream()
            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));
        
        if (isAdmin) {
            return true;
        }
        
        // Check if user is the applicant
        if (application.getUser().getEmail().equals(email)) {
            return true;
        }
        
        // Check if user is the recruiter for this job
        if (application.getJob().getCompany().getRecruiter() != null &&
            application.getJob().getCompany().getRecruiter().getEmail().equals(email)) {
            return true;
        }
        
        return false;
    }
}