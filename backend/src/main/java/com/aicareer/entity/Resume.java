package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "resumes")
@Data
@EqualsAndHashCode(callSuper = true)
public class Resume extends BaseEntity {
    
    @Column(name = "file_name", length = 255)
    private String fileName;
    
    @Column(name = "file_path", length = 255)
    private String filePath;
    
    @Column(name = "file_size")
    private Long fileSize;
    
    @Column(name = "is_current")
    private Boolean isCurrent = false;
    
    @Column(name = "parsed_data", columnDefinition = "TEXT")
    private String parsedData;
    
    @Column(name = "ats_score")
    private Integer atsScore;
    
    @Column(name = "file_type", length = 50)
    private String fileType;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Application> applications = new ArrayList<>();
}