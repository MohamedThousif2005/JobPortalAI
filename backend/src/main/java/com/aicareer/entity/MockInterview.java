package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "mock_interviews")
@Data
@EqualsAndHashCode(callSuper = true)
public class MockInterview extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(name = "job_title", length = 100)
    private String jobTitle;
    
    @Column(name = "company_name", length = 100)
    private String companyName;
    
    @Column(name = "experience_level", length = 50)
    private String experienceLevel;
    
    @Column(name = "difficulty", length = 20)
    private String difficulty;
    
    @Column(name = "overall_score")
    private Integer overallScore;
    
    @Column(name = "feedback", columnDefinition = "TEXT")
    private String feedback;
    
    @OneToMany(mappedBy = "mockInterview", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<InterviewQuestion> questions = new ArrayList<>();
}