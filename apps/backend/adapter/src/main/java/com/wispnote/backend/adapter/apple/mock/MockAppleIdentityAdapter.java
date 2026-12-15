package com.wispnote.backend.adapter.apple.mock;

import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import com.wispnote.backend.application.auth.model.AppleIdentity;
import com.wispnote.backend.application.auth.port.AppleIdentityPort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@ConditionalOnProperty(name = "apple.provider", havingValue = "mock", matchIfMissing = true)
public class MockAppleIdentityAdapter implements AppleIdentityPort {

    @Override
    public AppleIdentity verify(String idToken, String nonce) {
        log.info("Mock Apple id token verification, Sign in with Apple is not configured on this backend");
        throw new AppleClientException("errors.appleLogin.failed");
    }
}
