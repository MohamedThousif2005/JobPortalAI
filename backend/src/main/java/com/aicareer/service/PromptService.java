package com.aicareer.service;

import com.aicareer.util.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PromptService {

    private final PromptTemplates promptTemplates;

    public String getResumeAnalysisPrompt(String resumeText) {
        log.debug("Generating resume analysis prompt");
        return promptTemplates.getResumeAnalysisPrompt(resumeText);
    }

    public String getJobMatchPrompt(String resumeText, String jobDescription, String jobTitle, String experience) {
        log.debug("Generating job match prompt for: {}", jobTitle);
        return promptTemplates.getJobMatchPrompt(resumeText, jobDescription, jobTitle, experience);
    }

    public String getInterviewQuestionsPrompt(String company, String role, String experience, String difficulty) {
        log.debug("Generating interview questions prompt for: {} at {}", role, company);
        return promptTemplates.getInterviewQuestionsPrompt(company, role, experience, difficulty);
    }

    public String getMockInterviewEvaluationPrompt(String question, String answer, String role, String experience) {
        log.debug("Generating mock interview evaluation prompt for: {}", role);
        return promptTemplates.getMockInterviewEvaluationPrompt(question, answer, role, experience);
    }

    public String getCareerRoadmapPrompt(String currentSkills, String targetJob, String timeframe) {
        log.debug("Generating career roadmap prompt for: {}", targetJob);
        return promptTemplates.getCareerRoadmapPrompt(currentSkills, targetJob, timeframe);
    }

    public String getResumeBuilderPrompt(String personalInfo, String education, String skills, 
                                         String projects, String experience) {
        log.debug("Generating resume builder prompt");
        return promptTemplates.getResumeBuilderPrompt(personalInfo, education, skills, projects, experience);
    }

    public String getCustomPrompt(String template, Map<String, String> variables) {
        String prompt = template;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            prompt = prompt.replace("{" + entry.getKey() + "}", entry.getValue());
        }
        return prompt;
    }
}