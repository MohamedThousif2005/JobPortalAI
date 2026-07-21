package com.aicareer.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AIResponse {
    private boolean success;
    private Object data;
    private String message;
    @Builder.Default
    private Long timestamp = System.currentTimeMillis();
}