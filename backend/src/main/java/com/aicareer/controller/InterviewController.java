package com.aicareer.controller;

import com.aicareer.dto.request.InterviewScheduleRequest;
import com.aicareer.dto.response.InterviewResponse;
import com.aicareer.service.InterviewService;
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
@RequestMapping("/api/v1/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/schedule")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<InterviewResponse> scheduleInterview(
        @Valid @RequestBody InterviewScheduleRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(interviewService.scheduleInterview(request, userDetails.getUsername()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('SEEKER') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<Page<InterviewResponse>> getMyInterviews(
        @AuthenticationPrincipal UserDetails userDetails,
        @PageableDefault(size = 20, sort = "scheduledDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(interviewService.getInterviewsByUser(userDetails.getUsername(), pageable));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<Page<InterviewResponse>> getInterviewsByRecruiter(
        @AuthenticationPrincipal UserDetails userDetails,
        @PageableDefault(size = 20, sort = "scheduledDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(interviewService.getInterviewsByRecruiter(userDetails.getUsername(), pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("@interviewSecurity.canAccessInterview(#id)")
    public ResponseEntity<InterviewResponse> getInterviewById(@PathVariable Long id) {
        return ResponseEntity.ok(interviewService.getInterviewById(id));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<InterviewResponse> updateInterviewStatus(
        @PathVariable Long id,
        @RequestParam String status
    ) {
        return ResponseEntity.ok(interviewService.updateInterviewStatus(id, status));
    }

    @PutMapping("/{id}/reschedule")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<InterviewResponse> rescheduleInterview(
        @PathVariable Long id,
        @RequestParam String newDateTime
    ) {
        return ResponseEntity.ok(interviewService.rescheduleInterview(id, newDateTime));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<Void> cancelInterview(@PathVariable Long id) {
        interviewService.cancelInterview(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<InterviewResponse> addFeedback(
        @PathVariable Long id,
        @RequestParam String feedback
    ) {
        return ResponseEntity.ok(interviewService.addFeedback(id, feedback));
    }
}