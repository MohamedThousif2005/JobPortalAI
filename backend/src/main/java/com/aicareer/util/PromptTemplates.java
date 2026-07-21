package com.aicareer.util;

import org.springframework.stereotype.Component;

@Component
public class PromptTemplates {
    
    private static final String RESUME_ANALYSIS_PROMPT = """
        You are an expert HR professional and resume analyst.
        Analyze the following resume text and return ONLY a valid JSON object matching the schema below.
        Keep descriptions and lists concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Resume Text:
        {resumeText}
        
        JSON Schema:
        {
            "atsScore": "Score out of 100 (numeric value as a string)",
            "strengths": ["List of key strengths"],
            "weaknesses": ["List of weaknesses"],
            "grammarIssues": ["List of grammar/spelling issues"],
            "missingSkills": ["List of missing skills relevant to the candidate's field"],
            "suggestedCertifications": ["List of recommended certifications"],
            "suggestedProjects": ["List of suggested projects"],
            "overallImprovements": ["List of overall improvement suggestions"],
            "summary": "Brief summary of the candidate's profile"
        }
        """;
    
    private static final String JOB_MATCH_PROMPT = """
        You are an expert talent acquisition specialist.
        Compare the following resume and job description, and return ONLY a valid JSON object matching the schema below.
        Keep descriptions concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Resume Text:
        {resumeText}
        
        Job Description:
        {jobDescription}
        
        Job Title: {jobTitle}
        Required Experience: {experience}
        
        JSON Schema:
        {
            "matchPercentage": "Percentage match out of 100 (numeric value as a string)",
            "matchingSkills": ["List of skills that match"],
            "missingSkills": ["List of skills missing from resume"],
            "learningSuggestions": ["List of suggestions to bridge the skills gap"],
            "strengthAreas": ["Areas where candidate excels"],
            "improvementAreas": ["Areas for improvement"],
            "summary": "Overall summary of the match"
        }
        """;
    
    private static final String INTERVIEW_QUESTIONS_PROMPT = """
        You are a senior hiring manager and technical interviewer.
        Generate interview questions for the following position and return ONLY a valid JSON object matching the schema below.
        Keep questions and tips concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Company: {company}
        Role: {role}
        Experience Level: {experience}
        Difficulty: {difficulty}
        
        JSON Schema:
        {
            "hrQuestions": ["Question 1", "Question 2", "Question 3"],
            "technicalQuestions": ["Question 1", "Question 2", "Question 3"],
            "codingQuestions": ["Question 1", "Question 2"],
            "scenarioQuestions": ["Question 1", "Question 2"],
            "tipsForSuccess": ["List of preparation tips"]
        }
        """;
    
    private static final String MOCK_INTERVIEW_EVALUATION_PROMPT = """
        You are an expert interviewer evaluating a candidate's response.
        Evaluate the answer and return ONLY a valid JSON object matching the schema below.
        Keep descriptions concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Question: {question}
        Candidate's Answer: {answer}
        Role: {role}
        Experience Level: {experience}
        
        JSON Schema:
        {
            "score": "Overall score out of 10 (numeric value as a string)",
            "communicationScore": "Score out of 10 (numeric value as a string)",
            "technicalScore": "Score out of 10 (numeric value as a string)",
            "confidenceScore": "Score out of 10 (numeric value as a string)",
            "grammarScore": "Score out of 10 (numeric value as a string)",
            "structureScore": "Score out of 10 (numeric value as a string)",
            "strengths": ["List of strengths"],
            "weaknesses": ["List of weaknesses"],
            "suggestions": ["List of improvement suggestions"],
            "overallFeedback": "Detailed feedback"
        }
        """;
    
    private static final String CAREER_ROADMAP_PROMPT = """
        You are a career development expert and tech industry mentor.
        Create a personalized career roadmap and return ONLY a valid JSON object matching the schema below.
        Keep plans and suggestions concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Current Skills: {currentSkills}
        Target Job: {targetJob}
        Learning Timeframe: {timeframe}
        
        JSON Schema:
        {
            "monthlyPlan": [
                {
                    "month": 1,
                    "learningFocus": "Main focus for the month",
                    "specificGoals": ["Goal 1", "Goal 2"],
                    "resources": ["Resource 1", "Resource 2"]
                }
            ],
            "projects": [
                {
                    "name": "Project name",
                    "description": "Project description",
                    "technologies": ["Tech 1", "Tech 2"],
                    "learningOutcomes": ["Outcome 1", "Outcome 2"]
                }
            ],
            "certifications": [
                {
                    "name": "Certification name",
                    "provider": "Provider name",
                    "estimatedTime": "Time to complete",
                    "benefits": "Benefits of this certification"
                }
            ],
            "interviewPreparation": [
                "Preparation tip 1",
                "Preparation tip 2"
            ],
            "overallRecommendations": "Overall guidance and recommendations"
        }
        """;
    
    private static final String AI_LEARNING_ROADMAP_PROMPT = """
        You are a world-class technical mentor and career roadmap designer.
        Create a detailed, day-by-day learning roadmap for the technology/skill: {skill}.
        
        The user has the following parameters:
        - Technology/Skill to learn: {skill}
        - Total Duration: {duration} days
        - Current Skill Level: {currentSkillLevel}
        - Daily Study Hours Available: {dailyStudyHours} hours
        - Primary Learning Goal: {learningGoal}
        - Target Company (Optional): {targetCompany}
        You must generate a learning task for EVERY SINGLE DAY from Day 1 to Day {duration}. Do not skip any days.
        Provide your response ONLY as a valid JSON object matching the schema below.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        CRITICAL CONCISENESS REQUIREMENT: To avoid truncation and response limit failures, your output MUST be extremely brief.
        - Limit 'conceptExplanation' to a single short sentence (max 15 words).
        - Limit 'learningNotes' to a single key point or short sentence (max 10 words).
        - Limit 'practiceTask' to a simple exercise description (max 10 words).
        - Limit 'miniQuiz' to a very simple quiz format (max 20 words).
        Failure to keep responses short will cause a system error. Keep every description strictly minimal!
        
        JSON Schema:
        {
          "days": [
            {
              "dayNumber": 1,
              "topic": "Core topic name",
              "conceptExplanation": "A detailed explanation of the concept for this day",
              "learningNotes": "Key bullet points, syntax examples, or best practices to remember",
              "estimatedTime": 2,
              "difficulty": "Beginner",
              "practiceTask": "A hands-on coding task or exercise to complete",
              "miniQuiz": "A multiple choice question with options and correct answer or a quick check question"
            },
            ...
            {
              "dayNumber": {duration},
              "topic": "Final topic name",
              "conceptExplanation": "Explanation",
              "learningNotes": "Notes",
              "estimatedTime": 2,
              "difficulty": "Advanced",
              "practiceTask": "Task",
              "miniQuiz": "Quiz"
            }
          ],
          "nextSkills": ["Skill 1", "Skill 2"],
          "relatedCourses": ["Course 1", "Course 2"],
          "recommendedCertifications": ["Cert 1", "Cert 2"]
        }
        """;
    
    private static final String RESUME_BUILDER_PROMPT = """
        You are an expert resume writer and career coach.
        Generate resume content and return ONLY a valid JSON object matching the schema below.
        Keep descriptions and letters professional but concise to minimize token usage.
        Do NOT wrap the response in markdown blocks like ```json or ```.
        Do NOT include any conversational text, introductory text, or explanations outside the JSON.
        
        Personal Information:
        {personalInfo}
        
        Education:
        {education}
        
        Skills:
        {skills}
        
        Projects:
        {projects}
        
        Experience:
        {experience}
        
        JSON Schema:
        {
            "professionalSummary": "Well-crafted professional summary",
            "careerObjective": "Clear career objective statement",
            "projectDescriptions": {
                "project1": "Enhanced description of project 1",
                "project2": "Enhanced description of project 2"
            },
            "skillDescriptions": {
                "skill1": "Professional description of skill 1",
                "skill2": "Professional description of skill 2"
            },
            "achievementHighlights": ["List of 5 key achievements"],
            "coverLetter": "Generated cover letter based on the profile"
        }
        """;
    
    public String getResumeAnalysisPrompt(String resumeText) {
        return RESUME_ANALYSIS_PROMPT.replace("{resumeText}", resumeText);
    }
    
    public String getJobMatchPrompt(String resumeText, String jobDescription, String jobTitle, String experience) {
        return JOB_MATCH_PROMPT
            .replace("{resumeText}", resumeText)
            .replace("{jobDescription}", jobDescription)
            .replace("{jobTitle}", jobTitle)
            .replace("{experience}", experience);
    }
    
    public String getInterviewQuestionsPrompt(String company, String role, String experience, String difficulty) {
        return INTERVIEW_QUESTIONS_PROMPT
            .replace("{company}", company)
            .replace("{role}", role)
            .replace("{experience}", experience)
            .replace("{difficulty}", difficulty);
    }
    
    public String getMockInterviewEvaluationPrompt(String question, String answer, String role, String experience) {
        return MOCK_INTERVIEW_EVALUATION_PROMPT
            .replace("{question}", question)
            .replace("{answer}", answer)
            .replace("{role}", role)
            .replace("{experience}", experience);
    }
    
    public String getCareerRoadmapPrompt(String currentSkills, String targetJob, String timeframe) {
        return CAREER_ROADMAP_PROMPT
            .replace("{currentSkills}", currentSkills)
            .replace("{targetJob}", targetJob)
            .replace("{timeframe}", timeframe);
    }
    
    public String getResumeBuilderPrompt(String personalInfo, String education, String skills, 
                                         String projects, String experience) {
        return RESUME_BUILDER_PROMPT
            .replace("{personalInfo}", personalInfo)
            .replace("{education}", education)
            .replace("{skills}", skills)
            .replace("{projects}", projects)
            .replace("{experience}", experience);
    }

    public String getLearningRoadmapPrompt(String skill, String duration, String currentSkillLevel, 
                                           String dailyStudyHours, String learningGoal, String targetCompany) {
        return AI_LEARNING_ROADMAP_PROMPT
            .replace("{skill}", skill)
            .replace("{duration}", duration)
            .replace("{currentSkillLevel}", currentSkillLevel)
            .replace("{dailyStudyHours}", dailyStudyHours)
            .replace("{learningGoal}", learningGoal)
            .replace("{targetCompany}", targetCompany != null ? targetCompany : "Not Specified");
    }
}