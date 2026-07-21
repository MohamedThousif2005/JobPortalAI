package com.aicareer.service;

import com.aicareer.dto.request.InterviewScheduleRequest;
import com.aicareer.dto.response.InterviewResponse;
import com.aicareer.entity.Application;
import com.aicareer.entity.InterviewSession;
import com.aicareer.entity.InterviewSession.InterviewStatus;
import com.aicareer.repository.ApplicationRepository;
import com.aicareer.repository.InterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewService {

    private final InterviewSessionRepository interviewSessionRepository;
    private final ApplicationRepository applicationRepository;
    private final EmailService emailService;

    @Transactional
    public InterviewResponse scheduleInterview(InterviewScheduleRequest request, String recruiterEmail) {
        Application application = applicationRepository.findById(request.getApplicationId())
            .orElseThrow(() -> new RuntimeException("Application not found"));

        // Check if interview already scheduled
        if (application.getInterviewSession() != null) {
            throw new RuntimeException("Interview already scheduled for this application");
        }

        LocalDateTime scheduledDate = LocalDateTime.parse(
            request.getScheduledDate(), 
            DateTimeFormatter.ISO_DATE_TIME
        );

        InterviewSession interview = new InterviewSession();
        interview.setApplication(application);
        interview.setScheduledDate(scheduledDate);
        interview.setInterviewType(request.getInterviewType());
        interview.setStatus(InterviewStatus.SCHEDULED);
        interview.setMeetingLink(request.getMeetingLink());
        interview.setDuration(request.getDuration());
        interview.setInterviewerName(request.getInterviewerName());
        interview.setInterviewerEmail(request.getInterviewerEmail());

        interview = interviewSessionRepository.save(interview);

        // Update application status
        application.setStatus(Application.ApplicationStatus.INTERVIEW_SCHEDULED);
        applicationRepository.save(application);

        // Send email notifications
        emailService.sendInterviewScheduledEmail(
            application.getUser(),
            application.getJob().getTitle(),
            scheduledDate.toString(),
            request.getMeetingLink()
        );

        log.info("Interview scheduled for application: {} by recruiter: {}", 
            application.getId(), recruiterEmail);

        return mapToInterviewResponse(interview);
    }

    @Transactional
    public InterviewResponse updateInterviewStatus(Long interviewId, String status) {
        InterviewSession interview = interviewSessionRepository.findById(interviewId)
            .orElseThrow(() -> new RuntimeException("Interview not found"));

        InterviewStatus newStatus = InterviewStatus.valueOf(status.toUpperCase());
        interview.setStatus(newStatus);
        interview = interviewSessionRepository.save(interview);

        // Update application status if completed
        if (newStatus == InterviewStatus.COMPLETED) {
            Application application = interview.getApplication();
            application.setStatus(Application.ApplicationStatus.INTERVIEWED);
            applicationRepository.save(application);
        }

        log.info("Interview status updated: {} to {}", interviewId, status);
        return mapToInterviewResponse(interview);
    }

    @Transactional
    public InterviewResponse rescheduleInterview(Long interviewId, String newDateTime) {
        InterviewSession interview = interviewSessionRepository.findById(interviewId)
            .orElseThrow(() -> new RuntimeException("Interview not found"));

        LocalDateTime newScheduledDate = LocalDateTime.parse(
            newDateTime, 
            DateTimeFormatter.ISO_DATE_TIME
        );

        interview.setScheduledDate(newScheduledDate);
        interview.setStatus(InterviewStatus.RESCHEDULED);
        interview = interviewSessionRepository.save(interview);

        // Send reschedule notification
        emailService.sendInterviewRescheduledEmail(
            interview.getApplication().getUser(),
            interview.getApplication().getJob().getTitle(),
            newScheduledDate.toString()
        );

        log.info("Interview rescheduled: {} to {}", interviewId, newDateTime);
        return mapToInterviewResponse(interview);
    }

    @Transactional
    public void cancelInterview(Long interviewId) {
        InterviewSession interview = interviewSessionRepository.findById(interviewId)
            .orElseThrow(() -> new RuntimeException("Interview not found"));

        interview.setStatus(InterviewStatus.CANCELLED);
        interviewSessionRepository.save(interview);

        // Update application status
        Application application = interview.getApplication();
        application.setStatus(Application.ApplicationStatus.REVIEWED);
        applicationRepository.save(application);

        log.info("Interview cancelled: {}", interviewId);
    }

    @Transactional
    public InterviewResponse addFeedback(Long interviewId, String feedback) {
        InterviewSession interview = interviewSessionRepository.findById(interviewId)
            .orElseThrow(() -> new RuntimeException("Interview not found"));

        interview.setFeedback(feedback);
        interview = interviewSessionRepository.save(interview);

        log.info("Feedback added for interview: {}", interviewId);
        return mapToInterviewResponse(interview);
    }

    public Page<InterviewResponse> getInterviewsByUser(String email, Pageable pageable) {
        return interviewSessionRepository.findByApplicationUserEmail(email, pageable)
            .map(this::mapToInterviewResponse);
    }

    public Page<InterviewResponse> getInterviewsByRecruiter(String recruiterEmail, Pageable pageable) {
        return interviewSessionRepository.findByApplicationJobCompanyRecruiterEmail(recruiterEmail, pageable)
            .map(this::mapToInterviewResponse);
    }

    public InterviewResponse getInterviewById(Long id) {
        InterviewSession interview = interviewSessionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Interview not found"));
        return mapToInterviewResponse(interview);
    }

    private InterviewResponse mapToInterviewResponse(InterviewSession interview) {
        Application application = interview.getApplication();
        
        return InterviewResponse.builder()
            .id(interview.getId())
            .applicationId(application.getId())
            .jobTitle(application.getJob().getTitle())
            .companyName(application.getJob().getCompany().getName())
            .candidateName(application.getUser().getFullName())
            .candidateEmail(application.getUser().getEmail())
            .scheduledDate(interview.getScheduledDate())
            .interviewType(interview.getInterviewType())
            .status(interview.getStatus().toString())
            .meetingLink(interview.getMeetingLink())
            .duration(interview.getDuration())
            .feedback(interview.getFeedback())
            .interviewerName(interview.getInterviewerName())
            .interviewerEmail(interview.getInterviewerEmail())
            .createdAt(interview.getCreatedAt())
            .updatedAt(interview.getUpdatedAt())
            .build();
    }
}