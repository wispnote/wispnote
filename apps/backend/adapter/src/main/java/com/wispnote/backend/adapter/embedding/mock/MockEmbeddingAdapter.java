package com.wispnote.backend.adapter.embedding.mock;

import com.wispnote.backend.application.embedding.model.Embedding;
import com.wispnote.backend.application.embedding.port.EmbeddingPort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.Random;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@ConditionalOnProperty(name = "embedding.provider", havingValue = "mock", matchIfMissing = true)
public class MockEmbeddingAdapter implements EmbeddingPort {

    static final String MODEL = "mock";
    static final int DIMENSIONS = 1536;

    @Override
    public String model() {
        return MODEL;
    }

    @Override
    public Embedding embed(String text) {
        log.info("MOCK - Embedding text. {}", kv("textLength", text.length()));

        var vector = new Random(text.hashCode()).doubles(DIMENSIONS, -1, 1)
                .mapToObj(value -> (float) value)
                .toList();

        return new Embedding(MODEL, vector);
    }

    @Override
    public Embedding embedSearch(String text) {
        return embed(text);
    }
}
