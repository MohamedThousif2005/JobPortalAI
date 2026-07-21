package com.aicareer.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "approval_statuses")
@Data
public class ApprovalStatus {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", unique = true, nullable = false, length = 50)
    private String name;
}
