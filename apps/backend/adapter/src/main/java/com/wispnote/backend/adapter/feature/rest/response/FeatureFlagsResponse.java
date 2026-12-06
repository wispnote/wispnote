package com.wispnote.backend.adapter.feature.rest.response;

import com.wispnote.backend.application.feature.model.FeatureFlags;
import lombok.Builder;

@Builder
public record FeatureFlagsResponse(Boolean semanticSearchAvailable) {

    public static FeatureFlagsResponse from(FeatureFlags featureFlags) {
        return builder()
                .semanticSearchAvailable(featureFlags.semanticSearchAvailable())
                .build();
    }
}
