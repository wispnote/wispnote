package com.wispnote.backend.application.feature;

import com.wispnote.backend.application.feature.enums.FeatureType;
import com.wispnote.backend.application.feature.model.FeatureFlags;
import com.wispnote.backend.application.feature.port.FeaturePort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeatureFacade {

    private final FeaturePort featurePort;

    public FeatureFlags retrieveFeatureFlags(UUID memberId) {
        log.info("Retrieving feature flags for {}", kv("memberId", memberId));

        var semanticSearchAvailable = featurePort.isEnabled(FeatureType.SEMANTIC_SEARCH, memberId);

        return FeatureFlags.builder()
                .semanticSearchAvailable(semanticSearchAvailable)
                .build();
    }
}
