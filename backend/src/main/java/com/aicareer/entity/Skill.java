package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Entity
@Table(name = "skills")
@Data
@EqualsAndHashCode(callSuper = true)
public class Skill extends BaseEntity {
    
    @Column(name = "name", nullable = false, length = 50)
    private String name;
    
    @Column(name = "proficiency_level", length = 20)
    @Enumerated(EnumType.STRING)
    private ProficiencyLevel proficiencyLevel;
    
    @Column(name = "years_experience")
    private Integer yearsExperience;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    public enum ProficiencyLevel {
        BEGINNER, INTERMEDIATE, ADVANCED, EXPERT
    }
}