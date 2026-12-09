package com.wispnote.backend.application.feature.port;

import com.wispnote.backend.application.feature.enums.FeatureType;

import java.util.UUID;

public interface FeaturePort {
    boolean isEnabled(FeatureType type);

    boolean isEnabled(FeatureType type, UUID memberId);
}
