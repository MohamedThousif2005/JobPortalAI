package com.aicareer.security;

import com.aicareer.entity.Resume;
import com.aicareer.repository.ResumeRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component("resumeSecurity")
@RequiredArgsConstructor
public class ResumeSecurity {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    /**
     * Checks if the currently authenticated user can access a specific resume.
     * Admins can access any resume. Seekers can only access their own resumes.
     */
    public boolean canAccessResume(Long resumeId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        // Admins have full access
        boolean isAdmin = authentication.getAuthorities().stream()
            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN")
                          || auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        if (isAdmin) {
            return true;
        }

        // Seekers can only access their own resumes
        String email = authentication.getName();
        Resume resume = resumeRepository.findById(resumeId).orElse(null);
        if (resume == null) {
            return false;
        }

        return resume.getUser() != null && email.equals(resume.getUser().getEmail());
    }
}
