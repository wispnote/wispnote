package com.wispnote.backend.application.feature.model;

import lombok.Builder;

@Builder
public record FeatureFlags(boolean semanticSearchAvailable) {
}
