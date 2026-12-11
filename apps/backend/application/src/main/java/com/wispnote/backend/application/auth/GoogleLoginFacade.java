package com.wispnote.backend.application.auth;

import com.wispnote.backend.application.auth.exception.GoogleEmailNotVerifiedValidationException;
import com.wispnote.backend.application.auth.exception.GoogleLoginFailedValidationException;
import com.wispnote.backend.application.auth.model.AccessTokenResult;
import com.wispnote.backend.application.auth.model.GoogleIdentity;
import com.wispnote.backend.application.auth.port.AccessTokenPort;
import com.wispnote.backend.application.auth.port.GoogleIdentityPort;
import com.wispnote.backend.application.common.exception.ClientException;
import com.wispnote.backend.application.member.MemberAccessService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleLoginFacade {

    private static final Pattern LOOPBACK_REDIRECT_URI = Pattern.compile("^http://127\\.0\\.0\\.1:\\d+/callback$");

    private final GoogleIdentityPort googleIdentityPort;
    private final GoogleMemberService googleMemberService;
    private final AccessTokenPort accessTokenPort;
    private final MemberAccessService memberAccessService;

    public AccessTokenResult login(String code, String codeVerifier, String redirectUri) {
        log.info("Google login started");

        if (!LOOPBACK_REDIRECT_URI.matcher(redirectUri).matches()) {
            log.warn("Google login rejected, redirect uri is not loopback {}", kv("redirectUri", redirectUri));
            throw new GoogleLoginFailedValidationException();
        }

        return completeLogin(exchange(code, codeVerifier, redirectUri), false);
    }

    public AccessTokenResult loginWithIdToken(String idToken, boolean signInOnly) {
        log.info("Google id token login started {}", kv("signInOnly", signInOnly));

        return completeLogin(verify(idToken), signInOnly);
    }

    private AccessTokenResult completeLogin(GoogleIdentity identity, boolean signInOnly) {
        if (!identity.emailVerified()) {
            log.info("Google login rejected, email not verified at Google {}", kv("email", identity.email()));
            throw new GoogleEmailNotVerifiedValidationException();
        }

        var member = signInOnly
                ? googleMemberService.resolveExisting(identity)
                : googleMemberService.resolve(identity);

        memberAccessService.assertCanSignIn(member.id(), member.accessStatus());

        log.info("Google login completed for {}", kv("memberId", member.id()));
        return accessTokenPort.generate(member.id(), member.email());
    }

    private GoogleIdentity verify(String idToken) {
        try {
            return googleIdentityPort.verify(idToken);
        } catch (ClientException e) {
            log.warn("Google login rejected, id token verification failed", e);
            throw new GoogleLoginFailedValidationException();
        }
    }

    private GoogleIdentity exchange(String code, String codeVerifier, String redirectUri) {
        try {
            return googleIdentityPort.exchange(code, codeVerifier, redirectUri);
        } catch (ClientException e) {
            log.warn("Google login rejected, code exchange failed", e);
            throw new GoogleLoginFailedValidationException();
        }
    }
}
