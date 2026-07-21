package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "education")
@Data
@EqualsAndHashCode(callSuper = true)
public class Education extends BaseEntity {
    
    @Column(name = "institution", nullable = false, length = 100)
    private String institution;
    
    @Column(name = "degree", nullable = false, length = 100)
    private String degree;
    
    @Column(name = "field_of_study", length = 100)
    private String fieldOfStudy;
    
    @Column(name = "start_date")
    private LocalDate startDate;
    
    @Column(name = "end_date")
    private LocalDate endDate;
    
    @Column(name = "is_current")
    private Boolean isCurrent = false;
    
    @Column(name = "gpa")
    private BigDecimal gpa;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}