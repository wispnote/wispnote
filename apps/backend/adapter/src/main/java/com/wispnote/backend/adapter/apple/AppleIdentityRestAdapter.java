package com.wispnote.backend.adapter.apple;

import com.wispnote.backend.adapter.apple.config.AppleProperties;
import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import com.wispnote.backend.application.auth.model.AppleIdentity;
import com.wispnote.backend.application.auth.port.AppleIdentityPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "apple.provider", havingValue = "rest")
public class AppleIdentityRestAdapter implements AppleIdentityPort {

    private static final String NONCE_CLAIM = "nonce";

    private final JwtDecoder appleIdTokenDecoder;
    private final AppleProperties appleProperties;

    @Override
    public AppleIdentity verify(String rawIdToken, String nonce) {
        try {
            var idToken = appleIdTokenDecoder.decode(rawIdToken);

            if (!isExpectedNonce(idToken.getClaimAsString(NONCE_CLAIM), nonce)) {
                log.warn("Apple id token rejected, nonce does not match {}", kv("subject", idToken.getSubject()));
                throw new AppleClientException("errors.appleLogin.failed");
            }

            var identity = new AppleIdentity(idToken.getSubject(), normalizeEmail(idToken.getClaimAsString("email")),
                    Boolean.TRUE.equals(idToken.getClaimAsBoolean("email_verified")),
                    resolveClientId(idToken.getAudience()));

            log.info("Apple identity resolved {} {}", kv("subject", identity.subject()), kv("email", identity.email()));
            return identity;
        } catch (JwtException e) {
            log.warn("Apple id token rejected", e);
            throw new AppleClientException("errors.appleLogin.failed", e);
        }
    }

    private String resolveClientId(List<String> audience) {
        return audience.stream()
                .filter(appleProperties.getIdTokenAudiences()::contains)
                .findFirst()
                .orElse(null);
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.toLowerCase(Locale.ROOT);
    }

    private boolean isExpectedNonce(String tokenNonce, String nonce) {
        return tokenNonce != null
                && MessageDigest.isEqual(tokenNonce.getBytes(StandardCharsets.UTF_8), sha256Hex(nonce).getBytes(StandardCharsets.UTF_8));
    }

    private String sha256Hex(String value) {
        try {
            var digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
