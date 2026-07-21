package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Data
@EqualsAndHashCode(callSuper = true)
public class InterviewSession extends BaseEntity {
    
    @Column(name = "scheduled_date")
    private LocalDateTime scheduledDate;
    
    @Column(name = "interview_type", length = 50)
    private String interviewType;
    
    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private InterviewStatus status = InterviewStatus.SCHEDULED;
    
    @Column(name = "meeting_link", length = 255)
    private String meetingLink;
    
    @Column(name = "duration")
    private Integer duration;
    
    @Column(name = "feedback", columnDefinition = "TEXT")
    private String feedback;
    
    @Column(name = "interviewer_name", length = 100)
    private String interviewerName;
    
    @Column(name = "interviewer_email", length = 100)
    private String interviewerEmail;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;
    
    public enum InterviewStatus {
        SCHEDULED, COMPLETED, CANCELLED, RESCHEDULED
    }
}