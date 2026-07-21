package com.aicareer.service;

import com.aicareer.dto.request.*;
import com.aicareer.dto.response.AIResponse;
import com.aicareer.entity.*;
import com.aicareer.exception.AIServiceException;
import com.aicareer.repository.*;
import com.aicareer.util.ResourceMapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIService {
    
    private final GeminiService geminiService;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final MockInterviewRepository mockInterviewRepository;
    private final CareerRoadmapRepository careerRoadmapRepository;
    private final RoadmapDayRepository roadmapDayRepository;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;
    
    @Transactional
    public AIResponse analyzeResume(ResumeAnalysisRequest request) {
        try {
            // Get resume content
            Resume resume = resumeRepository.findById(request.getResumeId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
            
            String resumeText = resume.getParsedData();
            if (resumeText == null || resumeText.isEmpty()) {
                throw new RuntimeException("Resume content not available");
            }
            
            // Call Gemini API
            String analysisResult = geminiService.analyzeResume(resumeText);
            String cleanResult = cleanJsonContent(analysisResult);
            
            // Parse and save results
            var analysis = objectMapper.readValue(cleanResult, Object.class);
            
            // Update resume with ATS score
            Integer atsScore = 0;
            try {
                if (analysis instanceof java.util.Map) {
                    Object scoreObj = ((java.util.Map<?, ?>) analysis).get("atsScore");
                    if (scoreObj != null) {
                        String scoreStr = scoreObj.toString().replaceAll("[^0-9]", "");
                        if (!scoreStr.isEmpty()) {
                            atsScore = Integer.parseInt(scoreStr);
                        }
                    }
                }
            } catch (Exception e) {
                log.warn("Failed to extract atsScore from resume analysis JSON: {}", e.getMessage());
            }
            resume.setAtsScore(atsScore);
            resumeRepository.save(resume);
            
            return AIResponse.builder()
                .success(true)
                .data(analysis)
                .message("Resume analyzed successfully")
                .build();
                
        } catch (AIServiceException e) {
            log.error("AI service error during resume analysis: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue analyzing your resume using AI. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error analyzing resume: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to analyze resume: " + e.getMessage())
                .build();
        }
    }
    
    @Transactional
    public AIResponse analyzeJobMatch(JobMatchRequest request) {
        try {
            // Get resume and job
            Resume resume = resumeRepository.findById(request.getResumeId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
            
            Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));
            
            String resumeText = resume.getParsedData();
            String jobDescription = job.getDescription();
            String jobTitle = job.getTitle();
            String experience = job.getExperienceRequired();
            
            // Call Gemini API
            String matchAnalysis = geminiService.analyzeJobMatch(
                resumeText, jobDescription, jobTitle, experience
            );
            String cleanResult = cleanJsonContent(matchAnalysis);
            var analysis = objectMapper.readValue(cleanResult, Object.class);
            
            return AIResponse.builder()
                .success(true)
                .data(analysis)
                .message("Job match analysis completed")
                .build();
                
        } catch (AIServiceException e) {
            log.error("AI service error during job match analysis: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue comparing your resume with the job description. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error analyzing job match: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to analyze job match: " + e.getMessage())
                .build();
        }
    }
    
    @Transactional
    public AIResponse generateInterviewQuestions(InterviewQuestionRequest request) {
        try {
            String questions = geminiService.generateInterviewQuestions(
                request.getCompany(),
                request.getRole(),
                request.getExperience(),
                request.getDifficulty()
            );
            String cleanResult = cleanJsonContent(questions);
            var questionsData = objectMapper.readValue(cleanResult, Object.class);
            
            return AIResponse.builder()
                .success(true)
                .data(questionsData)
                .message("Interview questions generated successfully")
                .build();
                
        } catch (AIServiceException e) {
            log.error("AI service error during interview question generation: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue generating interview questions. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error generating interview questions: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to generate interview questions: " + e.getMessage())
                .build();
        }
    }
    
    @Transactional
    public AIResponse evaluateMockInterview(MockInterviewRequest request) {
        try {
            // Determine role/experience for evaluation context
            String role = "Software Engineer";
            String experienceLevel = "MID";

            // Try to load session context if sessionId is provided
            if (request.getSessionId() != null) {
                try {
                    MockInterview mockInterview = mockInterviewRepository.findById(request.getSessionId())
                        .orElse(null);
                    if (mockInterview != null) {
                        role = mockInterview.getJobTitle() != null ? mockInterview.getJobTitle() : role;
                        experienceLevel = mockInterview.getExperienceLevel() != null
                            ? mockInterview.getExperienceLevel() : experienceLevel;

                        String evaluation = geminiService.evaluateMockInterview(
                            request.getQuestion(), request.getAnswer(), role, experienceLevel
                        );
                        String cleanResult = cleanJsonContent(evaluation);
                        var evaluationData = objectMapper.readValue(cleanResult, Object.class);

                        // Find or create the question entry
                        InterviewQuestion interviewQuestion = mockInterview.getQuestions().stream()
                            .filter(q -> q.getQuestion().equalsIgnoreCase(request.getQuestion()))
                            .findFirst()
                            .orElse(null);

                        if (interviewQuestion == null) {
                            interviewQuestion = new InterviewQuestion();
                            interviewQuestion.setMockInterview(mockInterview);
                            interviewQuestion.setQuestion(request.getQuestion());
                            interviewQuestion.setSequenceNumber(mockInterview.getQuestions().size() + 1);
                            mockInterview.getQuestions().add(interviewQuestion);
                        }

                        interviewQuestion.setUserAnswer(request.getAnswer());
                        interviewQuestion.setEvaluation(cleanResult);

                        Integer questionScore = 0;
                        try {
                            if (evaluationData instanceof java.util.Map) {
                                Object scoreObj = ((java.util.Map<?, ?>) evaluationData).get("score");
                                if (scoreObj != null) {
                                    String scoreStr = scoreObj.toString().replaceAll("[^0-9]", "");
                                    if (!scoreStr.isEmpty()) {
                                        questionScore = Integer.parseInt(scoreStr);
                                    }
                                }
                            }
                        } catch (Exception e) {
                            log.warn("Failed to extract score: {}", e.getMessage());
                        }
                        interviewQuestion.setScore(questionScore);

                        long gradedCount = mockInterview.getQuestions().stream()
                            .filter(q -> q.getScore() != null).count();
                        if (gradedCount > 0) {
                            int totalScore = mockInterview.getQuestions().stream()
                                .filter(q -> q.getScore() != null)
                                .mapToInt(InterviewQuestion::getScore).sum();
                            mockInterview.setOverallScore((int) Math.round((double) totalScore / gradedCount));
                        }
                        mockInterviewRepository.save(mockInterview);

                        return AIResponse.builder()
                            .success(true).data(evaluationData)
                            .message("Mock interview evaluated successfully").build();
                    }
                } catch (Exception ex) {
                    log.warn("Session lookup failed (sessionId={}), falling back to standalone evaluation: {}",
                        request.getSessionId(), ex.getMessage());
                }
            }

            // Standalone evaluation — no session needed
            if (request.getJobTitle() != null && !request.getJobTitle().isBlank()) {
                role = request.getJobTitle();
            }
            if (request.getExperienceLevel() != null && !request.getExperienceLevel().isBlank()) {
                experienceLevel = request.getExperienceLevel();
            }

            String evaluation = geminiService.evaluateMockInterview(
                request.getQuestion(), request.getAnswer(), role, experienceLevel
            );
            String cleanResult = cleanJsonContent(evaluation);
            var evaluationData = objectMapper.readValue(cleanResult, Object.class);

            return AIResponse.builder()
                .success(true)
                .data(evaluationData)
                .message("Mock interview evaluated successfully")
                .build();

        } catch (AIServiceException e) {
            log.error("AI service error during mock interview evaluation: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue evaluating your response. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error evaluating mock interview: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to evaluate mock interview: " + e.getMessage())
                .build();
        }
    }

    
    @Transactional
    public AIResponse generateCareerRoadmap(CareerRoadmapRequest request, UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            String roadmap = geminiService.generateCareerRoadmap(
                request.getCurrentSkills(),
                request.getTargetJob(),
                request.getTimeframe()
            );
            String cleanResult = cleanJsonContent(roadmap);
            var roadmapData = objectMapper.readValue(cleanResult, Object.class);
            
            // Save roadmap to database
            CareerRoadmap careerRoadmap = new CareerRoadmap();
            careerRoadmap.setUser(user);
            careerRoadmap.setTargetJob(request.getTargetJob());
            careerRoadmap.setCurrentSkills(request.getCurrentSkills());
            careerRoadmap.setTimeframe(request.getTimeframe());
            // Serialize roadmap data as JSON string for storage
            try {
                careerRoadmap.setRoadmapData(objectMapper.writeValueAsString(roadmapData));
            } catch (Exception serEx) {
                log.warn("Failed to serialize roadmap data for storage: {}", serEx.getMessage());
                careerRoadmap.setRoadmapData(cleanResult);
            }
            
            careerRoadmapRepository.save(careerRoadmap);
            
            return AIResponse.builder()
                .success(true)
                .data(roadmapData)
                .message("Career roadmap generated successfully")
                .build();
                
        } catch (AIServiceException e) {
            log.error("AI service error during career roadmap generation: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue generating your career roadmap. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error generating career roadmap: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to generate career roadmap: " + e.getMessage())
                .build();
        }
    }
    
    @Transactional
    public AIResponse buildResume(ResumeBuildRequest request) {
        try {
            String resumeContent = geminiService.buildResume(
                request.getPersonalInfo(),
                request.getEducation(),
                request.getSkills(),
                request.getProjects(),
                request.getExperience()
            );
            String cleanResult = cleanJsonContent(resumeContent);
            var resumeData = objectMapper.readValue(cleanResult, Object.class);
            
            return AIResponse.builder()
                .success(true)
                .data(resumeData)
                .message("Resume built successfully")
                .build();
        } catch (AIServiceException e) {
            log.error("AI service error during resume building: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue building your resume profile. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error building resume: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to build resume: " + e.getMessage())
                .build();
        }
    }

    @Transactional
    public AIResponse generateLearningRoadmap(LearningRoadmapRequest request, UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Mark all existing roadmaps of this user as inactive
            List<CareerRoadmap> existing = careerRoadmapRepository.findByUserIdAndActiveTrue(user.getId());
            for (CareerRoadmap r : existing) {
                r.setActive(false);
            }
            careerRoadmapRepository.saveAll(existing);
            
            String response = geminiService.generateLearningRoadmap(
                request.getSkill(),
                String.valueOf(request.getDuration()),
                request.getCurrentSkillLevel(),
                String.valueOf(request.getDailyStudyHours()),
                request.getLearningGoal(),
                request.getTargetCompany()
            );
            
            String cleanResult = cleanJsonContent(response);
            Map<String, Object> roadmapMap = objectMapper.readValue(cleanResult, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
            
            CareerRoadmap roadmapEntity = new CareerRoadmap();
            roadmapEntity.setUser(user);
            roadmapEntity.setTargetJob(request.getSkill());
            roadmapEntity.setCurrentSkills(request.getCurrentSkillLevel());
            roadmapEntity.setTimeframe(request.getDuration() + " days");
            roadmapEntity.setRoadmapData(cleanResult);
            
            roadmapEntity.setSkill(request.getSkill());
            roadmapEntity.setDuration(request.getDuration());
            roadmapEntity.setCurrentSkillLevel(request.getCurrentSkillLevel());
            roadmapEntity.setDailyStudyHours(request.getDailyStudyHours());
            roadmapEntity.setLearningGoal(request.getLearningGoal());
            roadmapEntity.setTargetCompany(request.getTargetCompany());
            roadmapEntity.setProgress(0.0);
            roadmapEntity.setCurrentStreak(0);
            roadmapEntity.setLongestStreak(0);
            roadmapEntity.setCompleted(false);
            roadmapEntity.setStartDate(LocalDate.now());
            roadmapEntity.setLastActiveDate(LocalDateTime.now());
            roadmapEntity.setActive(true);
            
            // Serialize and save suggestions
            List<?> nextSkills = (List<?>) roadmapMap.get("nextSkills");
            List<?> relatedCourses = (List<?>) roadmapMap.get("relatedCourses");
            List<?> recommendedCertifications = (List<?>) roadmapMap.get("recommendedCertifications");
            
            roadmapEntity.setNextSkills(objectMapper.writeValueAsString(nextSkills != null ? nextSkills : Collections.emptyList()));
            roadmapEntity.setRelatedCourses(objectMapper.writeValueAsString(relatedCourses != null ? relatedCourses : Collections.emptyList()));
            roadmapEntity.setRecommendedCertifications(objectMapper.writeValueAsString(recommendedCertifications != null ? recommendedCertifications : Collections.emptyList()));
            
            // Save the roadmap first so we get its ID
            CareerRoadmap savedRoadmap = careerRoadmapRepository.save(roadmapEntity);
            
            // Now parse and save each RoadmapDay
            List<?> daysList = (List<?>) roadmapMap.get("days");
            if (daysList != null) {
                for (Object dayObj : daysList) {
                    Map<?, ?> dayMap = (Map<?, ?>) dayObj;
                    RoadmapDay dayEntity = new RoadmapDay();
                    dayEntity.setRoadmap(savedRoadmap);
                    dayEntity.setDayNumber(Integer.parseInt(dayMap.get("dayNumber").toString()));
                    dayEntity.setTopic(dayMap.get("topic").toString());
                    dayEntity.setConceptExplanation(dayMap.get("conceptExplanation").toString());
                    dayEntity.setLearningNotes(dayMap.get("learningNotes").toString());
                    dayEntity.setEstimatedTime(Integer.parseInt(dayMap.get("estimatedTime").toString()));
                    dayEntity.setDifficulty(dayMap.get("difficulty").toString());
                    dayEntity.setPracticeTask(dayMap.get("practiceTask").toString());
                    
                    Object miniQuizObj = dayMap.get("miniQuiz");
                    if (miniQuizObj != null) {
                        dayEntity.setMiniQuiz(objectMapper.writeValueAsString(miniQuizObj));
                    }
                    
                    // Resource Mapping: map resources to trusted ones!
                    List<Map<String, String>> trustedResources = ResourceMapper.getResourcesForSkill(request.getSkill());
                    dayEntity.setResources(objectMapper.writeValueAsString(trustedResources));
                    dayEntity.setCompleted(false);
                    roadmapDayRepository.save(dayEntity);
                }
            }
            
            // Send In-App Notification
            notificationService.createNotification(
                user,
                "New Roadmap Created! 🚀",
                "Your " + request.getDuration() + "-day learning roadmap for " + request.getSkill() + " is ready. Let's start learning!",
                "SYSTEM"
            );
            
            // Load days and map to response representation to avoid JPA entity circular references
            List<RoadmapDay> savedDays = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(savedRoadmap.getId());
            Map<String, Object> responseData = mapRoadmapToResponseMap(savedRoadmap, savedDays);
            
            return AIResponse.builder()
                .success(true)
                .data(responseData)
                .message("Learning roadmap generated and saved successfully")
                .build();
                
        } catch (AIServiceException e) {
            log.error("AI service error during learning roadmap generation: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("We encountered an issue generating your career roadmap. Please try again in a moment.")
                .build();
        } catch (Exception e) {
            log.error("Error generating learning roadmap: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to generate learning roadmap: " + e.getMessage())
                .build();
        }
    }

    private Map<String, Object> mapRoadmapToResponseMap(CareerRoadmap active, List<RoadmapDay> days) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", active.getId());
        data.put("skill", active.getSkill());
        data.put("duration", active.getDuration());
        data.put("currentSkillLevel", active.getCurrentSkillLevel());
        data.put("dailyStudyHours", active.getDailyStudyHours());
        data.put("learningGoal", active.getLearningGoal());
        data.put("targetCompany", active.getTargetCompany());
        data.put("progress", active.getProgress());
        data.put("currentStreak", active.getCurrentStreak());
        data.put("longestStreak", active.getLongestStreak());
        data.put("completed", active.getCompleted());
        data.put("startDate", active.getStartDate());
        
        List<Map<String, Object>> mappedDays = new ArrayList<>();
        if (days != null) {
            for (RoadmapDay day : days) {
                Map<String, Object> dayMap = new HashMap<>();
                dayMap.put("id", day.getId());
                dayMap.put("dayNumber", day.getDayNumber());
                dayMap.put("topic", day.getTopic());
                dayMap.put("conceptExplanation", day.getConceptExplanation());
                dayMap.put("learningNotes", day.getLearningNotes());
                dayMap.put("estimatedTime", day.getEstimatedTime());
                dayMap.put("difficulty", day.getDifficulty());
                dayMap.put("practiceTask", day.getPracticeTask());
                dayMap.put("miniQuiz", day.getMiniQuiz());
                dayMap.put("resources", day.getResources());
                dayMap.put("completed", day.getCompleted());
                dayMap.put("completionDate", day.getCompletionDate());
                mappedDays.add(dayMap);
            }
        }
        data.put("days", mappedDays);
        return data;
    }

    @Transactional
    public AIResponse getActiveRoadmap(UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            List<CareerRoadmap> roadmaps = careerRoadmapRepository.findByUserIdAndActiveTrue(user.getId());
            if (roadmaps.isEmpty()) {
                return AIResponse.builder()
                    .success(false)
                    .message("No active roadmap found")
                    .build();
            }
            
            CareerRoadmap active = roadmaps.get(0);
            
            // Update last active date
            active.setLastActiveDate(LocalDateTime.now());
            careerRoadmapRepository.save(active);
            
            // Load days
            List<RoadmapDay> days = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(active.getId());
            Map<String, Object> responseData = mapRoadmapToResponseMap(active, days);
            
            return AIResponse.builder()
                .success(true)
                .data(responseData)
                .message("Active roadmap fetched successfully")
                .build();
                
        } catch (Exception e) {
            log.error("Error fetching active roadmap: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to fetch active roadmap: " + e.getMessage())
                .build();
        }
    }

    @Transactional
    public AIResponse completeRoadmapDay(Long dayId, UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            RoadmapDay day = roadmapDayRepository.findById(dayId)
                .orElseThrow(() -> new RuntimeException("Roadmap day not found"));
            
            CareerRoadmap roadmap = day.getRoadmap();
            if (!roadmap.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Unauthorized access to this roadmap");
            }
            
            if (!day.getCompleted()) {
                day.setCompleted(true);
                day.setCompletionDate(LocalDateTime.now());
                roadmapDayRepository.save(day);
                
                // Recalculate progress
                List<RoadmapDay> days = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(roadmap.getId());
                long completedCount = days.stream().filter(RoadmapDay::getCompleted).count();
                double progressPercent = (completedCount * 100.0) / roadmap.getDuration();
                roadmap.setProgress(progressPercent);
                
                if (completedCount == roadmap.getDuration()) {
                    roadmap.setCompleted(true);
                    
                    // Create Notification
                    notificationService.createNotification(
                        user,
                        "Congratulations! 🎓",
                        "You have successfully completed your learning roadmap for " + roadmap.getSkill() + "! Your certificate is ready.",
                        "COMPLETION"
                    );
                }
                
                // Calculate streak
                LocalDateTime lastCompleted = roadmap.getLastCompletedDate();
                LocalDateTime now = LocalDateTime.now();
                if (lastCompleted == null) {
                    roadmap.setCurrentStreak(1);
                    roadmap.setLongestStreak(1);
                } else {
                    long daysBetween = ChronoUnit.DAYS.between(lastCompleted.toLocalDate(), now.toLocalDate());
                    if (daysBetween == 1) {
                        roadmap.setCurrentStreak(roadmap.getCurrentStreak() + 1);
                        roadmap.setLongestStreak(Math.max(roadmap.getLongestStreak(), roadmap.getCurrentStreak()));
                    } else if (daysBetween > 1) {
                        roadmap.setCurrentStreak(1);
                    }
                }
                roadmap.setLastCompletedDate(now);
                roadmap.setLastActiveDate(now);
                careerRoadmapRepository.save(roadmap);
            }
            
            return AIResponse.builder()
                .success(true)
                .message("Roadmap day marked as completed")
                .build();
                
        } catch (Exception e) {
            log.error("Error completing roadmap day: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to complete roadmap day: " + e.getMessage())
                .build();
        }
    }

    @Transactional
    public AIResponse incompleteRoadmapDay(Long dayId, UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            RoadmapDay day = roadmapDayRepository.findById(dayId)
                .orElseThrow(() -> new RuntimeException("Roadmap day not found"));
            
            CareerRoadmap roadmap = day.getRoadmap();
            if (!roadmap.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Unauthorized access to this roadmap");
            }
            
            if (day.getCompleted()) {
                day.setCompleted(false);
                day.setCompletionDate(null);
                roadmapDayRepository.save(day);
                
                // Recalculate progress
                List<RoadmapDay> days = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(roadmap.getId());
                long completedCount = days.stream().filter(RoadmapDay::getCompleted).count();
                double progressPercent = (completedCount * 100.0) / roadmap.getDuration();
                roadmap.setProgress(progressPercent);
                
                if (completedCount < roadmap.getDuration()) {
                    roadmap.setCompleted(false);
                }
                roadmap.setLastActiveDate(LocalDateTime.now());
                careerRoadmapRepository.save(roadmap);
            }
            
            return AIResponse.builder()
                .success(true)
                .message("Roadmap day marked as incomplete")
                .build();
                
        } catch (Exception e) {
            log.error("Error updating roadmap day: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to update roadmap day: " + e.getMessage())
                .build();
        }
    }

    @Transactional
    public AIResponse getCompletionDetails(Long roadmapId, UserDetails userDetails) {
        try {
            User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            CareerRoadmap roadmap = careerRoadmapRepository.findById(roadmapId)
                .orElseThrow(() -> new RuntimeException("Roadmap not found"));
            
            if (!roadmap.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Unauthorized access to this roadmap");
            }
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("userName", user.getFirstName() + " " + user.getLastName());
            responseData.put("skill", roadmap.getSkill());
            responseData.put("duration", roadmap.getDuration());
            responseData.put("completionDate", roadmap.getLastCompletedDate() != null ? roadmap.getLastCompletedDate().toLocalDate() : LocalDate.now());
            responseData.put("certificateId", "CERT-" + roadmap.getId() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            
            try {
                responseData.put("nextSkills", objectMapper.readValue(roadmap.getNextSkills(), List.class));
            } catch (Exception e) {
                responseData.put("nextSkills", Collections.emptyList());
            }
            try {
                responseData.put("relatedCourses", objectMapper.readValue(roadmap.getRelatedCourses(), List.class));
            } catch (Exception e) {
                responseData.put("relatedCourses", Collections.emptyList());
            }
            try {
                responseData.put("recommendedCertifications", objectMapper.readValue(roadmap.getRecommendedCertifications(), List.class));
            } catch (Exception e) {
                responseData.put("recommendedCertifications", Collections.emptyList());
            }
            
            String skillQuery = roadmap.getSkill();
            org.springframework.data.domain.Page<Job> jobsPage = jobRepository.searchJobs(skillQuery, LocalDate.now(), org.springframework.data.domain.PageRequest.of(0, 10));
            List<Job> matchedJobs = jobsPage.getContent();
            
            List<Map<String, Object>> mappedJobs = new ArrayList<>();
            for (Job j : matchedJobs) {
                Map<String, Object> jobMap = new HashMap<>();
                jobMap.put("id", j.getId());
                jobMap.put("title", j.getTitle());
                jobMap.put("companyName", j.getCompany().getName());
                jobMap.put("location", j.getLocation());
                jobMap.put("experienceRequired", j.getExperienceRequired());
                jobMap.put("salaryMin", j.getSalaryMin());
                jobMap.put("salaryMax", j.getSalaryMax());
                mappedJobs.add(jobMap);
            }
            responseData.put("matchingJobs", mappedJobs);
            
            return AIResponse.builder()
                .success(true)
                .data(responseData)
                .message("Completion details loaded successfully")
                .build();
                
        } catch (Exception e) {
            log.error("Error loading completion details: {}", e.getMessage(), e);
            return AIResponse.builder()
                .success(false)
                .message("Failed to load completion details: " + e.getMessage())
                .build();
        }
    }

    private String cleanJsonContent(String rawContent) {
        if (rawContent == null) {
            return null;
        }
        rawContent = rawContent.trim();
        if (rawContent.startsWith("```")) {
            int firstNewline = rawContent.indexOf('\n');
            if (firstNewline != -1) {
                rawContent = rawContent.substring(firstNewline + 1);
            }
            if (rawContent.endsWith("```")) {
                rawContent = rawContent.substring(0, rawContent.length() - 3);
            }
        }
        return rawContent.trim();
    }
}