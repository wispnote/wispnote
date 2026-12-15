package com.wispnote.backend.adapter.apple.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.List;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "apple")
public class AppleProperties {
    private String provider;
    private List<String> idTokenAudiences = List.of();
    private String issuer;
    private String jwkSetUri;
    private String baseUrl;
    private Duration readTimeout;
    private String servicesId;
    private String redirectUri;
    private String teamId;
    private String keyId;
    private String privateKey;
    private String tokenEncryptionKey;
}
