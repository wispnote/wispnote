package com.wispnote.backend.adapter.embedding.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "openai")
public class OpenAiProperties {
    private String apiKey;
    private String embeddingModel = "text-embedding-3-small";
    private Duration timeout = Duration.ofSeconds(10);
    private int maxRetries = 2;
    private Duration searchTimeout = Duration.ofSeconds(3);
}
