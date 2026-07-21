package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Entity
@Table(name = "roadmap_days")
@Data
@EqualsAndHashCode(callSuper = true)
public class RoadmapDay extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roadmap_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private CareerRoadmap roadmap;

    @Column(name = "day_number", nullable = false)
    private Integer dayNumber;

    @Column(name = "topic", nullable = false, length = 255)
    private String topic;

    @Column(name = "concept_explanation", columnDefinition = "TEXT")
    private String conceptExplanation;

    @Column(name = "learning_notes", columnDefinition = "TEXT")
    private String learningNotes;

    @Column(name = "estimated_time")
    private Integer estimatedTime; // in hours

    @Column(name = "difficulty", length = 50)
    private String difficulty;

    @Column(name = "practice_task", columnDefinition = "TEXT")
    private String practiceTask;

    @Column(name = "mini_quiz", columnDefinition = "TEXT")
    private String miniQuiz;

    @Column(name = "resources", columnDefinition = "TEXT")
    private String resources; // JSON string of trusted resources

    @Column(name = "completed")
    private Boolean completed = false;

    @Column(name = "completion_date")
    private LocalDateTime completionDate;
}
