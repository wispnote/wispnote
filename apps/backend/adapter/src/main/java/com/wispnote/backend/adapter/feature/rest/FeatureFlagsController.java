package com.wispnote.backend.adapter.feature.rest;

import com.wispnote.backend.adapter.auth.model.CustomUserDetails;
import com.wispnote.backend.adapter.feature.rest.response.FeatureFlagsResponse;
import com.wispnote.backend.application.feature.FeatureFacade;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/members/me/feature-flags")
public class FeatureFlagsController {

    private final FeatureFacade featureFacade;

    @GetMapping
    public FeatureFlagsResponse retrieve(@AuthenticationPrincipal CustomUserDetails userDetail) {
        var featureFlags = featureFacade.retrieveFeatureFlags(userDetail.getId());
        return FeatureFlagsResponse.from(featureFlags);
    }
}
