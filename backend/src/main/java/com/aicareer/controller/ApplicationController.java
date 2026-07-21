package com.aicareer.controller;

import com.aicareer.dto.request.ApplicationRequest;
import com.aicareer.dto.response.ApplicationResponse;
import com.aicareer.service.ApplicationService;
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

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
public class ApplicationController {
    
    private final ApplicationService applicationService;
    
    @PostMapping
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<ApplicationResponse> applyToJob(
        @Valid @RequestBody ApplicationRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(applicationService.applyToJob(request, userDetails.getUsername()));
    }
    
    @GetMapping
    @PreAuthorize("hasAnyRole('SEEKER', 'ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Page<ApplicationResponse>> getMyApplications(
        @AuthenticationPrincipal UserDetails userDetails,
        @PageableDefault(size = 20, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(applicationService.getApplicationsByUser(userDetails.getUsername(), pageable));
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("@applicationSecurity.canViewApplication(#id)")
    public ResponseEntity<ApplicationResponse> getApplicationById(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getApplicationById(id));
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
        @PathVariable Long id,
        @RequestParam String status
    ) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, status));
    }
    
    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<Page<ApplicationResponse>> getApplicationsByJob(
        @PathVariable Long jobId,
        @PageableDefault(size = 20, sort = "appliedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(applicationService.getApplicationsByJob(jobId, pageable));
    }
}