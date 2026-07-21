package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "career_roadmaps")
@Data
@EqualsAndHashCode(callSuper = true)
public class CareerRoadmap extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User user;
    
    @Column(name = "target_job", nullable = false, length = 100)
    private String targetJob;
    
    @Column(name = "current_skills", columnDefinition = "TEXT")
    private String currentSkills;
    
    @Column(name = "timeframe", length = 50)
    private String timeframe;
    
    @Column(name = "roadmap_data", columnDefinition = "TEXT")
    private String roadmapData;

    @Column(name = "skill", length = 100)
    private String skill;

    @Column(name = "duration")
    private Integer duration;

    @Column(name = "current_skill_level", length = 50)
    private String currentSkillLevel;

    @Column(name = "daily_study_hours")
    private Integer dailyStudyHours;

    @Column(name = "learning_goal", columnDefinition = "TEXT")
    private String learningGoal;

    @Column(name = "target_company", length = 100)
    private String targetCompany;

    @Column(name = "progress")
    private Double progress = 0.0;

    @Column(name = "current_streak")
    private Integer currentStreak = 0;

    @Column(name = "longest_streak")
    private Integer longestStreak = 0;

    @Column(name = "last_completed_date")
    private LocalDateTime lastCompletedDate;

    @Column(name = "last_active_date")
    private LocalDateTime lastActiveDate;

    @Column(name = "completed")
    private Boolean completed = false;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "active")
    private Boolean active = true;

    @Column(name = "next_skills", columnDefinition = "TEXT")
    private String nextSkills;

    @Column(name = "related_courses", columnDefinition = "TEXT")
    private String relatedCourses;

    @Column(name = "recommended_certifications", columnDefinition = "TEXT")
    private String recommendedCertifications;

    @OneToMany(mappedBy = "roadmap", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RoadmapDay> days = new ArrayList<>();
}