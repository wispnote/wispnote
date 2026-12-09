package com.wispnote.backend.application.embedding.port;

import com.wispnote.backend.application.embedding.model.Embedding;

public interface EmbeddingPort {
    String model();

    Embedding embed(String text);

    Embedding embedSearch(String text);
}
