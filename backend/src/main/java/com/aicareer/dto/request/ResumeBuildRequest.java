package com.aicareer.dto.request;

import lombok.Data;

@Data
public class ResumeBuildRequest {
    private String personalInfo;
    private String education;
    private String skills;
    private String projects;
    private String experience;
}