package com.wispnote.backend.adapter.apple.config;

import com.wispnote.backend.adapter.apple.AppleTokenRestClient;
import com.wispnote.backend.adapter.apple.exception.AppleClientErrorHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Configuration
@RequiredArgsConstructor
@ConditionalOnProperty(name = "apple.provider", havingValue = "rest")
public class AppleRestClientConfiguration {

    private final AppleProperties appleProperties;

    @Bean
    AppleTokenRestClient appleTokenRestClient(AppleClientErrorHandler errorHandler) {
        var requestFactory = new JdkClientHttpRequestFactory();
        requestFactory.setReadTimeout(appleProperties.getReadTimeout());

        var restClient = RestClient.builder()
                .defaultStatusHandler(errorHandler)
                .baseUrl(appleProperties.getBaseUrl())
                .requestFactory(requestFactory)
                .build();

        var factory = HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient)).build();
        return factory.createClient(AppleTokenRestClient.class);
    }
}
