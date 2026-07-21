package com.aicareer.controller;

import com.aicareer.dto.request.*;
import com.aicareer.dto.response.AIResponse;
import com.aicareer.service.AIService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AIController {
    
    private final AIService aiService;
    
    @PostMapping("/resume/analyze")
    public ResponseEntity<AIResponse> analyzeResume(
        @Valid @RequestBody ResumeAnalysisRequest request
    ) {
        return ResponseEntity.ok(aiService.analyzeResume(request));
    }
    
    @PostMapping("/job/match")
    public ResponseEntity<AIResponse> analyzeJobMatch(
        @Valid @RequestBody JobMatchRequest request
    ) {
        return ResponseEntity.ok(aiService.analyzeJobMatch(request));
    }
    
    @PostMapping("/interview/questions")
    public ResponseEntity<AIResponse> generateInterviewQuestions(
        @Valid @RequestBody InterviewQuestionRequest request
    ) {
        return ResponseEntity.ok(aiService.generateInterviewQuestions(request));
    }
    
    @PostMapping("/mock-interview/evaluate")
    public ResponseEntity<AIResponse> evaluateMockInterview(
        @Valid @RequestBody MockInterviewRequest request
    ) {
        return ResponseEntity.ok(aiService.evaluateMockInterview(request));
    }
    
    @PostMapping("/roadmap/generate")
    public ResponseEntity<AIResponse> generateCareerRoadmap(
        @Valid @RequestBody CareerRoadmapRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.generateCareerRoadmap(request, userDetails));
    }
    
    @PostMapping("/resume/build")
    public ResponseEntity<AIResponse> buildResume(
        @Valid @RequestBody ResumeBuildRequest request
    ) {
        return ResponseEntity.ok(aiService.buildResume(request));
    }

    @PostMapping("/roadmap/learning/generate")
    public ResponseEntity<AIResponse> generateLearningRoadmap(
        @Valid @RequestBody LearningRoadmapRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.generateLearningRoadmap(request, userDetails));
    }

    @GetMapping("/roadmap/active")
    public ResponseEntity<AIResponse> getActiveRoadmap(
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.getActiveRoadmap(userDetails));
    }

    @PutMapping("/roadmap/days/{dayId}/complete")
    public ResponseEntity<AIResponse> completeRoadmapDay(
        @PathVariable Long dayId,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.completeRoadmapDay(dayId, userDetails));
    }

    @PutMapping("/roadmap/days/{dayId}/incomplete")
    public ResponseEntity<AIResponse> incompleteRoadmapDay(
        @PathVariable Long dayId,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.incompleteRoadmapDay(dayId, userDetails));
    }

    @GetMapping("/roadmap/{id}/completion-details")
    public ResponseEntity<AIResponse> getCompletionDetails(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(aiService.getCompletionDetails(id, userDetails));
    }
}