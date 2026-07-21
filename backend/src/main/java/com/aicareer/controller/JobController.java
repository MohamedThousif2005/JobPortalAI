package com.aicareer.controller;

import com.aicareer.dto.request.JobRequest;
import com.aicareer.dto.response.JobResponse;
import com.aicareer.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
public class JobController {
    
    private final JobService jobService;
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<JobResponse> createJob(
        @Valid @RequestBody JobRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(jobService.createJob(request, userDetails.getUsername()));
    }
    
    @GetMapping
    public ResponseEntity<Page<JobResponse>> getActiveJobs(
        @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.getActiveJobs(pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<JobResponse>> searchJobs(
        @RequestParam(required = false) String keyword,
        @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.searchJobs(keyword, pageable));
    }
    
    @GetMapping("/filter")
    public ResponseEntity<Page<JobResponse>> filterJobs(
        @RequestParam(required = false) String location,
        @RequestParam(required = false) String experience,
        @RequestParam(required = false) String employmentType,
        @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(jobService.filterJobs(location, experience, employmentType, pageable));
    }
    
    @GetMapping("/featured")
    public ResponseEntity<List<JobResponse>> getFeaturedJobs() {
        return ResponseEntity.ok(jobService.getFeaturedJobs());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<JobResponse> updateJob(
        @PathVariable Long id,
        @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.ok(jobService.updateJob(id, request));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.ok().build();
    }
}