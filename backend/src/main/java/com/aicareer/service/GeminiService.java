package com.aicareer.service;

import com.aicareer.config.GeminiConfig;
import com.aicareer.exception.AIServiceException;
import com.aicareer.util.PromptTemplates;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {
    
    private final GeminiConfig geminiConfig;
    private final PromptTemplates promptTemplates;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    public String generateContent(String prompt) {
        try {
            String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                geminiConfig.getModel(),
                geminiConfig.getApiKey()
            );
            
            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, String> part = new HashMap<>();
            part.put("text", prompt);
            content.put("parts", new Map[]{part});
            requestBody.put("contents", new Map[]{content});
            
            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("temperature", geminiConfig.getTemperature());
            generationConfig.put("maxOutputTokens", geminiConfig.getMaxTokens());
            generationConfig.put("responseMimeType", "application/json");
            requestBody.put("generationConfig", generationConfig);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<String> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                String.class
            );
            
            if (response.getStatusCode() == HttpStatus.OK) {
                return extractTextFromResponse(response.getBody());
            } else {
                log.error("Gemini API error: {}", response.getStatusCode());
                throw new RuntimeException("Failed to generate content from Gemini API: Status " + response.getStatusCode());
            }
            
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            String responseBody = e.getResponseBodyAsString();
            HttpStatus status = HttpStatus.resolve(e.getStatusCode().value());

            if (status == HttpStatus.TOO_MANY_REQUESTS) {
                // Parse retry delay from response body
                long retryDelaySeconds = parseRetryDelay(responseBody);
                log.warn("Gemini API rate limit hit (429). Suggested retry delay: {}s. Response: {}", retryDelaySeconds, responseBody);
                throw new RateLimitException("Gemini API rate limit exceeded. Retry after " + retryDelaySeconds + "s.", retryDelaySeconds, e);
            } else if (status == HttpStatus.NOT_FOUND) {
                log.error("Gemini model '{}' not found (404). Check gemini.model in application.properties. Response: {}", geminiConfig.getModel(), responseBody);
                throw new RuntimeException("Gemini model '" + geminiConfig.getModel() + "' is not available. Please update the model name.", e);
            } else if (status == HttpStatus.BAD_REQUEST) {
                log.error("Gemini API bad request (400). This may indicate an invalid API key. Response: {}", responseBody);
                throw new RuntimeException("Invalid Gemini API request (400): " + responseBody, e);
            } else {
                log.error("Gemini API HTTP error {}: {}", e.getStatusCode(), responseBody);
                throw new RuntimeException("Gemini API error " + e.getStatusCode() + ": " + responseBody, e);
            }
        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Error generating AI content: " + e.getMessage(), e);
        }
    }

    /**
     * Parses retryDelay seconds from a Gemini 429 response body.
     * Expected format: "retryDelay": "34s" inside details array.
     */
    private long parseRetryDelay(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode details = root.path("error").path("details");
            if (details.isArray()) {
                for (JsonNode detail : details) {
                    JsonNode retryDelay = detail.path("retryDelay");
                    if (!retryDelay.isMissingNode()) {
                        String delayStr = retryDelay.asText().replaceAll("[^0-9]", "");
                        if (!delayStr.isEmpty()) {
                            return Long.parseLong(delayStr);
                        }
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("Could not parse retryDelay from 429 response: {}", ex.getMessage());
        }
        return 60L; // default fallback
    }
    
    private String extractTextFromResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && candidates.size() > 0) {
                JsonNode content = candidates.get(0).path("content");
                JsonNode parts = content.path("parts");
                if (parts.isArray() && parts.size() > 0) {
                    return parts.get(0).path("text").asText();
                }
            }
            log.warn("Unexpected response format from Gemini API: {}", responseBody);
            return responseBody;
        } catch (Exception e) {
            log.error("Error parsing Gemini response: {}", e.getMessage(), e);
            return responseBody;
        }
    }
    
    private String generateContentWithRetry(String prompt) {
        int maxRetries = 3;
        int attempt = 0;
        Exception lastException = null;
        String rawResponse = null;
        String cleanedResponse = null;
        
        while (attempt <= maxRetries) {
            try {
                rawResponse = generateContent(prompt);
                cleanedResponse = cleanJsonContent(rawResponse);
                
                // Validate if it is a valid JSON before returning
                objectMapper.readTree(cleanedResponse);
                
                // If it is valid JSON, return it
                return cleanedResponse;
            } catch (RateLimitException rle) {
                lastException = rle;
                attempt++;
                long waitMs = rle.getRetryAfterSeconds() * 1000L;
                log.warn("Rate limit on attempt {}/{}. Waiting {}ms before retry.", attempt, maxRetries + 1, waitMs);

                if (attempt <= maxRetries) {
                    try {
                        Thread.sleep(waitMs);
                    } catch (InterruptedException ie) {
                        log.warn("Retry sleep interrupted", ie);
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            } catch (Exception e) {
                lastException = e;
                attempt++;
                log.warn("Attempt {}/{} failed. Error: {}. Raw Gemini response: {}",
                    attempt, maxRetries + 1, e.getMessage(), rawResponse);
                
                if (attempt <= maxRetries) {
                    long sleepMs = attempt * 3000L;
                    log.info("Sleeping for {}ms before retry attempt {}", sleepMs, attempt + 1);
                    try {
                        Thread.sleep(sleepMs);
                    } catch (InterruptedException ie) {
                        log.warn("Retry sleep interrupted", ie);
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }
        
        // Log final failure with raw response
        log.error("Gemini service failed to produce a valid JSON response after {} retries. Last error: {}. Raw response: {}",
            maxRetries, lastException != null ? lastException.getMessage() : "unknown", rawResponse);
            
        throw new AIServiceException("Failed to obtain a valid JSON response from AI service after retries. Last error: " 
            + (lastException != null ? lastException.getMessage() : "unknown"), lastException);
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

    // ----- Inner exception for rate limit with retry info -----
    private static class RateLimitException extends RuntimeException {
        private final long retryAfterSeconds;
        RateLimitException(String message, long retryAfterSeconds, Throwable cause) {
            super(message, cause);
            this.retryAfterSeconds = retryAfterSeconds;
        }
        long getRetryAfterSeconds() { return retryAfterSeconds; }
    }
    
    // Helper methods for specific AI features
    public String analyzeResume(String resumeText) {
        String prompt = promptTemplates.getResumeAnalysisPrompt(resumeText);
        return generateContentWithRetry(prompt);
    }
    
    public String analyzeJobMatch(String resumeText, String jobDescription, String jobTitle, String experience) {
        String prompt = promptTemplates.getJobMatchPrompt(resumeText, jobDescription, jobTitle, experience);
        return generateContentWithRetry(prompt);
    }
    
    public String generateInterviewQuestions(String company, String role, String experience, String difficulty) {
        String prompt = promptTemplates.getInterviewQuestionsPrompt(company, role, experience, difficulty);
        return generateContentWithRetry(prompt);
    }
    
    public String evaluateMockInterview(String question, String answer, String role, String experience) {
        String prompt = promptTemplates.getMockInterviewEvaluationPrompt(question, answer, role, experience);
        return generateContentWithRetry(prompt);
    }
    
    public String generateCareerRoadmap(String currentSkills, String targetJob, String timeframe) {
        String prompt = promptTemplates.getCareerRoadmapPrompt(currentSkills, targetJob, timeframe);
        return generateContentWithRetry(prompt);
    }
    
    public String generateLearningRoadmap(String skill, String duration, String currentSkillLevel, 
                                          String dailyStudyHours, String learningGoal, String targetCompany) {
        String prompt = promptTemplates.getLearningRoadmapPrompt(
            skill, duration, currentSkillLevel, dailyStudyHours, learningGoal, targetCompany
        );
        return generateContentWithRetry(prompt);
    }
    
    public String buildResume(String personalInfo, String education, String skills, String projects, String experience) {
        String prompt = promptTemplates.getResumeBuilderPrompt(personalInfo, education, skills, projects, experience);
        return generateContentWithRetry(prompt);
    }
}
