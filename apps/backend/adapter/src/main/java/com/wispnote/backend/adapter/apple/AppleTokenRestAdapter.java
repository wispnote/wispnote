package com.wispnote.backend.adapter.apple;

import com.wispnote.backend.adapter.apple.config.AppleProperties;
import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import com.wispnote.backend.application.auth.port.AppleTokenPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClientException;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "apple.provider", havingValue = "rest")
public class AppleTokenRestAdapter implements AppleTokenPort {

    private final AppleTokenRestClient appleTokenRestClient;
    private final AppleClientSecretGenerator appleClientSecretGenerator;
    private final AppleProperties appleProperties;

    @Override
    public String exchange(String clientId, String authorizationCode) {
        var form = new LinkedMultiValueMap<String, String>();
        form.add("grant_type", "authorization_code");
        form.add("code", authorizationCode);
        form.add("client_id", clientId);
        form.add("client_secret", appleClientSecretGenerator.generate(clientId));

        if (clientId.equals(appleProperties.getServicesId())) {
            form.add("redirect_uri", appleProperties.getRedirectUri());
        }

        try {
            var response = appleTokenRestClient.exchange(form);

            if (response == null || StringUtils.isBlank(response.refreshToken())) {
                log.warn("Apple token exchange returned no refresh token {}", kv("clientId", clientId));
                throw new AppleClientException("errors.appleLogin.failed");
            }

            return response.refreshToken();
        } catch (RestClientException e) {
            throw new AppleClientException("errors.appleLogin.failed", e);
        }
    }

    @Override
    public void revoke(String clientId, String refreshToken) {
        var form = new LinkedMultiValueMap<String, String>();
        form.add("token", refreshToken);
        form.add("token_type_hint", "refresh_token");
        form.add("client_id", clientId);
        form.add("client_secret", appleClientSecretGenerator.generate(clientId));

        try {
            appleTokenRestClient.revoke(form);
        } catch (RestClientException e) {
            throw new AppleClientException("errors.appleLogin.failed", e);
        }
    }
}
