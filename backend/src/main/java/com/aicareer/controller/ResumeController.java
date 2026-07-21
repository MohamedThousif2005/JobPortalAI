package com.aicareer.controller;

import com.aicareer.dto.response.ResumeResponse;
import com.aicareer.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/resumes")
@RequiredArgsConstructor
public class ResumeController {
    
    private final ResumeService resumeService;
    
    @PostMapping("/upload")
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<ResumeResponse> uploadResume(
        @RequestParam("file") MultipartFile file,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        String email = userDetails.getUsername();
        return ResponseEntity.ok(resumeService.uploadResume(file, email));
    }
    
    @GetMapping
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<List<ResumeResponse>> getMyResumes(
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        String email = userDetails.getUsername();
        return ResponseEntity.ok(resumeService.getResumesByEmail(email));
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("@resumeSecurity.canAccessResume(#id)")
    public ResponseEntity<ResumeResponse> getResumeById(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getResumeById(id));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("@resumeSecurity.canAccessResume(#id)")
    public ResponseEntity<Void> deleteResume(@PathVariable Long id) {
        resumeService.deleteResume(id);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{id}/set-current")
    @PreAuthorize("@resumeSecurity.canAccessResume(#id)")
    public ResponseEntity<ResumeResponse> setCurrentResume(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.setCurrentResume(id));
    }
}