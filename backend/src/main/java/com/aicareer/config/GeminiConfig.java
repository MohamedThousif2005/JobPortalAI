package com.aicareer.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "gemini")
@Data
public class GeminiConfig {
    private String apiKey;
    private String model = "gemini-1.5-flash";
    private Double temperature = 0.7;
    private Integer maxTokens = 2048;
}