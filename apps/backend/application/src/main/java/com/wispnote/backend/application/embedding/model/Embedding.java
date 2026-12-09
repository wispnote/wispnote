package com.wispnote.backend.application.embedding.model;

import java.util.List;

public record Embedding(String model, List<Float> vector) {
}
