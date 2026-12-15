package com.wispnote.backend.adapter.apple.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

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
}
