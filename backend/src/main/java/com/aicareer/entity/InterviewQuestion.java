package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Entity
@Table(name = "interview_questions")
@Data
@EqualsAndHashCode(callSuper = true)
public class InterviewQuestion extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mock_interview_id")
    private MockInterview mockInterview;
    
    @Column(name = "question", nullable = false, columnDefinition = "TEXT")
    private String question;
    
    @Column(name = "user_answer", columnDefinition = "TEXT")
    private String userAnswer;
    
    @Column(name = "evaluation", columnDefinition = "TEXT")
    private String evaluation;
    
    @Column(name = "score")
    private Integer score;
    
    @Column(name = "sequence_number")
    private Integer sequenceNumber;
}