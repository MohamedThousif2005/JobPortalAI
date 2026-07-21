package com.aicareer.service;

import com.aicareer.dto.request.ApplicationRequest;
import com.aicareer.dto.response.ApplicationResponse;
import com.aicareer.entity.Application;
import com.aicareer.entity.Application.ApplicationStatus;
import com.aicareer.entity.Job;
import com.aicareer.entity.Resume;
import com.aicareer.entity.User;
import com.aicareer.mapper.ApplicationMapper;
import com.aicareer.repository.ApplicationRepository;
import com.aicareer.repository.JobRepository;
import com.aicareer.repository.ResumeRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ApplicationMapper applicationMapper;
    private final EmailService emailService;
    private final JobService jobService;

    @Transactional
    public ApplicationResponse applyToJob(ApplicationRequest request, String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return applyToJob(request, user.getId());
    }

    public Page<ApplicationResponse> getApplicationsByUser(String email, Pageable pageable) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return getApplicationsByUser(user.getId(), pageable);
    }

    @Transactional
    public ApplicationResponse applyToJob(ApplicationRequest request, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Job job = jobRepository.findById(request.getJobId())
            .orElseThrow(() -> new RuntimeException("Job not found"));
        
        // Check if already applied
        if (applicationRepository.findByJobIdAndUserId(job.getId(), user.getId()).isPresent()) {
            throw new RuntimeException("You have already applied to this job");
        }
        
        // Check if job is active
        if (!job.getIsActive()) {
            throw new RuntimeException("This job is no longer accepting applications");
        }
        
        Resume resume = null;
        if (request.getResumeId() != null) {
            resume = resumeRepository.findById(request.getResumeId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        } else {
            // Get current resume
            resume = resumeRepository.findCurrentResumeByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("No resume found. Please upload a resume"));
        }
        
        Application application = new Application();
        application.setUser(user);
        application.setJob(job);
        application.setResume(resume);
        application.setCoverLetter(request.getCoverLetter());
        application.setStatus(ApplicationStatus.APPLIED);
        application.setNotes(request.getNotes());
        
        application = applicationRepository.save(application);
        
        // Increment application count
        jobService.incrementApplicationCount(job.getId());
        
        // Send confirmation email
        emailService.sendApplicationConfirmationEmail(user, job);
        
        log.info("Application submitted: {} for job: {} by user: {}", 
            application.getId(), job.getTitle(), user.getEmail());
        
        return applicationMapper.toResponse(application);
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long applicationId, String status) {
        Application application = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new RuntimeException("Application not found"));
        
        ApplicationStatus newStatus = ApplicationStatus.valueOf(status.toUpperCase());
        application.setStatus(newStatus);
        application = applicationRepository.save(application);
        
        // Send status update email
        emailService.sendApplicationStatusEmail(application.getUser(), 
            application.getJob().getTitle(), newStatus.toString());
        
        log.info("Application status updated: {} to {} for application: {}", 
            applicationId, status, application.getUser().getEmail());
        
        return applicationMapper.toResponse(application);
    }

    public Page<ApplicationResponse> getApplicationsByUser(Long userId, Pageable pageable) {
        return applicationRepository.findByUserId(userId, pageable)
            .map(applicationMapper::toResponse);
    }

    public Page<ApplicationResponse> getApplicationsByJob(Long jobId, Pageable pageable) {
        return applicationRepository.findByJobId(jobId, pageable)
            .map(applicationMapper::toResponse);
    }

    public ApplicationResponse getApplicationById(Long id) {
        Application application = applicationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Application not found"));
        return applicationMapper.toResponse(application);
    }

    public Page<ApplicationResponse> getApplicationsByRecruiter(Long recruiterId, Pageable pageable) {
        return applicationRepository.findByRecruiterId(recruiterId, pageable)
            .map(applicationMapper::toResponse);
    }

    public Long countApplicationsByUser(Long userId) {
        return applicationRepository.countApplicationsByUser(userId);
    }

    public Long countPendingApplicationsByJob(Long jobId) {
        return applicationRepository.countPendingApplications(jobId);
    }
}