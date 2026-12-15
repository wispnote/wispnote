package com.wispnote.backend.application.auth;

import com.wispnote.backend.application.auth.model.MemberAppleToken;
import com.wispnote.backend.application.auth.port.AppleTokenPort;
import com.wispnote.backend.application.auth.port.MemberAppleTokenPort;
import com.wispnote.backend.application.common.exception.ClientException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppleTokenService {

    private final AppleTokenPort appleTokenPort;
    private final MemberAppleTokenPort memberAppleTokenPort;

    public void store(UUID memberId, String clientId, String authorizationCode) {
        if (authorizationCode == null || authorizationCode.isBlank()) {
            log.info("Apple login carried no authorization code, no token is stored for {}", kv("memberId", memberId));
            return;
        }

        try {
            var refreshToken = appleTokenPort.exchange(clientId, authorizationCode);
            memberAppleTokenPort.save(memberId, clientId, refreshToken);
            log.info("Apple refresh token stored for {} {}", kv("memberId", memberId), kv("clientId", clientId));
        } catch (ClientException e) {
            log.warn("Apple refresh token could not be stored for {} {}", kv("memberId", memberId), kv("clientId", clientId), e);
        }
    }

    public void revokeAll(UUID memberId) {
        memberAppleTokenPort.findAllByMemberId(memberId).forEach(this::revoke);
        memberAppleTokenPort.deleteAllByMemberId(memberId);
    }

    private void revoke(MemberAppleToken token) {
        try {
            appleTokenPort.revoke(token.clientId(), token.refreshToken());
            log.info("Apple refresh token revoked for {} {}", kv("memberId", token.memberId()), kv("clientId", token.clientId()));
        } catch (ClientException e) {
            log.warn("Apple refresh token could not be revoked for {} {}", kv("memberId", token.memberId()), kv("clientId", token.clientId()), e);
        }
    }
}
