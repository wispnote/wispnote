package com.wispnote.backend.adapter.embedding.config;

import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.StringUtils;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
@ConditionalOnProperty(name = "embedding.provider", havingValue = "openai")
public class OpenAiClientConfiguration {

    private final OpenAiProperties openAiProperties;

    @Bean
    public OpenAIClient openAiClient() {
        if (StringUtils.isBlank(openAiProperties.getApiKey())) {
            throw new IllegalStateException("openai.api-key is blank: set OPENAI_API_KEY, or run with embedding.provider=mock");
        }

        return OpenAIOkHttpClient.builder()
                .apiKey(openAiProperties.getApiKey())
                .timeout(openAiProperties.getTimeout())
                .maxRetries(openAiProperties.getMaxRetries())
                .build();
    }
}
