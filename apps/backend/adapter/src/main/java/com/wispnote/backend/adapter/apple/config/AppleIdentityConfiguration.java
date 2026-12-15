package com.wispnote.backend.adapter.apple.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import java.util.List;

@Configuration
@RequiredArgsConstructor
@ConditionalOnProperty(name = "apple.provider", havingValue = "rest")
public class AppleIdentityConfiguration {

    private final AppleProperties appleProperties;

    @Bean
    JwtDecoder appleIdTokenDecoder() {
        var audienceValidator = new JwtClaimValidator<List<String>>(JwtClaimNames.AUD,
                audience -> audience != null && audience.stream().anyMatch(appleProperties.getIdTokenAudiences()::contains));
        var decoder = NimbusJwtDecoder.withJwkSetUri(appleProperties.getJwkSetUri()).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<Jwt>(
                JwtValidators.createDefaultWithIssuer(appleProperties.getIssuer()),
                audienceValidator));
        return decoder;
    }
}
