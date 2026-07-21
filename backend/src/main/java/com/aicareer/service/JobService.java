package com.aicareer.service;

import com.aicareer.dto.request.JobRequest;
import com.aicareer.dto.response.JobResponse;
import com.aicareer.entity.Company;
import com.aicareer.entity.Job;
import com.aicareer.entity.User;
import com.aicareer.repository.CompanyRepository;
import com.aicareer.repository.JobRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobService {
    
    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public JobResponse createJob(JobRequest request, String email) {
        User recruiter = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Recruiter not found"));
        return createJob(request, recruiter.getId());
    }

    @Transactional
    public JobResponse createJob(JobRequest request, Long recruiterId) {
        Company company = companyRepository.findById(request.getCompanyId())
            .orElseThrow(() -> new RuntimeException("Company not found"));
        
        User recruiter = userRepository.findById(recruiterId)
            .orElseThrow(() -> new RuntimeException("Recruiter not found"));
        
        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setResponsibilities(request.getResponsibilities());
        job.setLocation(request.getLocation());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setExperienceRequired(request.getExperienceRequired());
        job.setEmploymentType(request.getEmploymentType());
        job.setSkillsRequired(request.getSkillsRequired());
        job.setExpiryDate(request.getExpiryDate());
        job.setIsActive(true);
        job.setIsFeatured(request.getIsFeatured() != null ? request.getIsFeatured() : false);
        job.setCompany(company);
        job.setPostedBy(recruiter);
        
        job = jobRepository.save(job);
        log.info("Job created: {} by recruiter: {}", job.getTitle(), recruiter.getEmail());
        return mapToJobResponse(job);
    }
    
    @Transactional
    public JobResponse updateJob(Long id, JobRequest request) {
        Job job = jobRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        
        if (request.getTitle() != null) job.setTitle(request.getTitle());
        if (request.getDescription() != null) job.setDescription(request.getDescription());
        if (request.getRequirements() != null) job.setRequirements(request.getRequirements());
        if (request.getResponsibilities() != null) job.setResponsibilities(request.getResponsibilities());
        if (request.getLocation() != null) job.setLocation(request.getLocation());
        if (request.getSalaryMin() != null) job.setSalaryMin(request.getSalaryMin());
        if (request.getSalaryMax() != null) job.setSalaryMax(request.getSalaryMax());
        if (request.getExperienceRequired() != null) job.setExperienceRequired(request.getExperienceRequired());
        if (request.getEmploymentType() != null) job.setEmploymentType(request.getEmploymentType());
        if (request.getSkillsRequired() != null) job.setSkillsRequired(request.getSkillsRequired());
        if (request.getExpiryDate() != null) job.setExpiryDate(request.getExpiryDate());
        if (request.getIsFeatured() != null) job.setIsFeatured(request.getIsFeatured());
        
        job = jobRepository.save(job);
        log.info("Job updated: {}", job.getTitle());
        return mapToJobResponse(job);
    }
    
    @Transactional
    public void deleteJob(Long id) {
        Job job = jobRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setIsActive(false);
        jobRepository.save(job);
        log.info("Job deleted: {}", job.getTitle());
    }
    
    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        // Increment view count
        job.setViewsCount(job.getViewsCount() + 1);
        jobRepository.save(job);
        return mapToJobResponse(job);
    }
    
    public Page<JobResponse> getActiveJobs(Pageable pageable) {
        return jobRepository.findActiveJobs(LocalDate.now(), pageable)
            .map(this::mapToJobResponse);
    }
    
    public Page<JobResponse> searchJobs(String keyword, Pageable pageable) {
        return jobRepository.searchJobs(keyword, LocalDate.now(), pageable)
            .map(this::mapToJobResponse);
    }
    
    public Page<JobResponse> filterJobs(String location, String experience, 
                                       String employmentType, Pageable pageable) {
        return jobRepository.filterJobs(location, experience, employmentType, 
                                       LocalDate.now(), pageable)
            .map(this::mapToJobResponse);
    }
    
    public List<JobResponse> getFeaturedJobs() {
        return jobRepository.findFeaturedJobs(Pageable.ofSize(6))
            .stream()
            .map(this::mapToJobResponse)
            .collect(Collectors.toList());
    }
    
    public Page<JobResponse> getJobsByCompany(Long companyId, Pageable pageable) {
        return jobRepository.findByCompanyId(companyId, pageable)
            .map(this::mapToJobResponse);
    }
    
    public List<JobResponse> getJobsByRecruiter(Long recruiterId) {
        return jobRepository.findByRecruiterId(recruiterId)
            .stream()
            .map(this::mapToJobResponse)
            .collect(Collectors.toList());
    }
    
    public Long countActiveJobs() {
        return jobRepository.count();
    }
    
    public Long countActiveJobsByCompany(Long companyId) {
        return jobRepository.countActiveJobsByCompany(companyId);
    }
    
    @Transactional
    public void incrementApplicationCount(Long jobId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setApplicationsCount(job.getApplicationsCount() + 1);
        jobRepository.save(job);
    }
    
    private JobResponse mapToJobResponse(Job job) {
        return JobResponse.builder()
            .id(job.getId())
            .title(job.getTitle())
            .description(job.getDescription())
            .requirements(job.getRequirements())
            .responsibilities(job.getResponsibilities())
            .location(job.getLocation())
            .salaryMin(job.getSalaryMin())
            .salaryMax(job.getSalaryMax())
            .experienceRequired(job.getExperienceRequired())
            .employmentType(job.getEmploymentType())
            .skillsRequired(job.getSkillsRequired())
            .isActive(job.getIsActive())
            .isFeatured(job.getIsFeatured())
            .viewsCount(job.getViewsCount())
            .applicationsCount(job.getApplicationsCount())
            .expiryDate(job.getExpiryDate())
            .companyId(job.getCompany().getId())
            .companyName(job.getCompany().getName())
            .postedBy(job.getPostedBy() != null ? job.getPostedBy().getFullName() : null)
            .createdAt(job.getCreatedAt())
            .updatedAt(job.getUpdatedAt())
            .build();
    }
}