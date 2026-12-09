package com.wispnote.backend.adapter.embedding.openai;

import com.openai.client.OpenAIClient;
import com.openai.errors.OpenAIException;
import com.openai.models.embeddings.EmbeddingCreateParams;
import com.wispnote.backend.adapter.embedding.config.OpenAiProperties;
import com.wispnote.backend.adapter.embedding.exception.EmbeddingClientException;
import com.wispnote.backend.application.embedding.model.Embedding;
import com.wispnote.backend.application.embedding.port.EmbeddingPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "embedding.provider", havingValue = "openai")
public class OpenAiEmbeddingAdapter implements EmbeddingPort {

    private final OpenAIClient openAiClient;
    private final OpenAiProperties openAiProperties;

    @Override
    public String model() {
        return openAiProperties.getEmbeddingModel();
    }

    @Override
    public Embedding embed(String text) {
        return embed(openAiClient, text);
    }

    @Override
    public Embedding embedSearch(String text) {
        var searchClient = openAiClient.withOptions(options -> options
                .timeout(openAiProperties.getSearchTimeout())
                .maxRetries(0));

        return embed(searchClient, text);
    }

    private Embedding embed(OpenAIClient client, String text) {
        var model = model();
        var params = EmbeddingCreateParams.builder()
                .model(model)
                .input(text)
                .build();

        log.info("Embedding text with OpenAI. {}, {}", kv("model", model), kv("textLength", text.length()));

        try {
            var response = client.embeddings().create(params);
            var vector = response.data().getFirst().embedding();

            log.info("OpenAI call completed. {}, {}",
                    kv("totalTokens", response.usage().totalTokens()),
                    kv("dimensions", vector.size()));

            return new Embedding(model, vector);
        } catch (OpenAIException e) {
            log.warn("OpenAI call failed.", e);
            throw new EmbeddingClientException("errors.embedding.failed", e);
        }
    }
}
