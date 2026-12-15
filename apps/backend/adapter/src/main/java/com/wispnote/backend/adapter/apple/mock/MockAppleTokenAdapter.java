package com.wispnote.backend.adapter.apple.mock;

import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import com.wispnote.backend.application.auth.port.AppleTokenPort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@ConditionalOnProperty(name = "apple.provider", havingValue = "mock", matchIfMissing = true)
public class MockAppleTokenAdapter implements AppleTokenPort {

    @Override
    public String exchange(String clientId, String authorizationCode) {
        log.info("Mock Apple token exchange, Sign in with Apple is not configured on this backend");
        throw new AppleClientException("errors.appleLogin.failed");
    }

    @Override
    public void revoke(String clientId, String refreshToken) {
        log.info("Mock Apple token revocation, nothing is sent to Apple");
    }
}
