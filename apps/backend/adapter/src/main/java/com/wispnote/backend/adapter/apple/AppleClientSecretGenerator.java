package com.wispnote.backend.adapter.apple;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.ECDSASigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.wispnote.backend.adapter.apple.config.AppleProperties;
import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Component;

import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.interfaces.ECPrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class AppleClientSecretGenerator {

    private static final Duration TIME_TO_LIVE = Duration.ofMinutes(5);

    private final AppleProperties appleProperties;

    public String generate(String clientId) {
        if (StringUtils.isAnyBlank(appleProperties.getTeamId(), appleProperties.getKeyId(), appleProperties.getPrivateKey())) {
            throw new AppleClientException("Sign in with Apple key is not configured");
        }

        try {
            var now = Instant.now();
            var claims = new JWTClaimsSet.Builder()
                    .issuer(appleProperties.getTeamId())
                    .issueTime(Date.from(now))
                    .expirationTime(Date.from(now.plus(TIME_TO_LIVE)))
                    .audience(appleProperties.getIssuer())
                    .subject(clientId)
                    .build();
            var header = new JWSHeader.Builder(JWSAlgorithm.ES256)
                    .keyID(appleProperties.getKeyId())
                    .build();
            var clientSecret = new SignedJWT(header, claims);
            clientSecret.sign(new ECDSASigner(readPrivateKey()));

            return clientSecret.serialize();
        } catch (JOSEException | GeneralSecurityException | IllegalArgumentException e) {
            throw new AppleClientException("Sign in with Apple client secret could not be signed", e);
        }
    }

    private ECPrivateKey readPrivateKey() throws GeneralSecurityException {
        var encoded = appleProperties.getPrivateKey()
                .replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replace("\\n", "")
                .replaceAll("\\s", "");
        var keySpec = new PKCS8EncodedKeySpec(Base64.getDecoder().decode(encoded));

        return (ECPrivateKey) KeyFactory.getInstance("EC").generatePrivate(keySpec);
    }
}
