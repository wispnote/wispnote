package com.wispnote.backend.application.auth;

import com.wispnote.backend.application.auth.exception.AppleLoginFailedValidationException;
import com.wispnote.backend.application.auth.model.AccessTokenResult;
import com.wispnote.backend.application.auth.model.AppleIdentity;
import com.wispnote.backend.application.auth.port.AccessTokenPort;
import com.wispnote.backend.application.auth.port.AppleIdentityPort;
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
public class AppleLoginFacade {

    private static final Pattern DESKTOP_STATE = Pattern.compile("^(\\d{4,5})\\.[A-Za-z0-9_-]{32,128}$");
    private static final Pattern ID_TOKEN = Pattern.compile("^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$");
    private static final Pattern AUTHORIZATION_CODE = Pattern.compile("^[A-Za-z0-9._-]+$");
    private static final int MIN_LOOPBACK_PORT = 1024;
    private static final int MAX_LOOPBACK_PORT = 65535;

    private final AppleIdentityPort appleIdentityPort;
    private final AppleMemberService appleMemberService;
    private final AppleTokenService appleTokenService;
    private final AccessTokenPort accessTokenPort;
    private final MemberAccessService memberAccessService;

    public AccessTokenResult loginWithIdToken(String idToken, String nonce, String authorizationCode) {
        log.info("Apple id token login started");

        var identity = verify(idToken, nonce);
        var member = appleMemberService.resolve(identity);

        memberAccessService.assertCanSignIn(member.id(), member.accessStatus());

        appleTokenService.store(member.id(), identity.clientId(), authorizationCode);

        log.info("Apple login completed for {}", kv("memberId", member.id()));
        return accessTokenPort.generate(member.id(), member.email());
    }

    public String resolveDesktopRedirect(String state, String idToken, String authorizationCode) {
        var matcher = DESKTOP_STATE.matcher(state == null ? "" : state);

        if (!matcher.matches()) {
            log.warn("Apple callback rejected, state is not a desktop state");
            throw new AppleLoginFailedValidationException();
        }

        var port = Integer.parseInt(matcher.group(1));

        if (port < MIN_LOOPBACK_PORT || port > MAX_LOOPBACK_PORT) {
            log.warn("Apple callback rejected, port is out of range {}", kv("port", port));
            throw new AppleLoginFailedValidationException();
        }

        var redirect = "http://127.0.0.1:" + port + "/callback?state=" + state;

        if (idToken == null || !ID_TOKEN.matcher(idToken).matches()) {
            log.info("Apple callback relayed without an id token {}", kv("port", port));
            return redirect + "&error=failed";
        }

        redirect += "&id_token=" + idToken;

        if (authorizationCode == null || !AUTHORIZATION_CODE.matcher(authorizationCode).matches()) {
            log.warn("Apple callback relayed without an authorization code {}", kv("port", port));
            return redirect;
        }

        log.info("Apple callback relayed to the desktop {}", kv("port", port));
        return redirect + "&code=" + authorizationCode;
    }

    private AppleIdentity verify(String idToken, String nonce) {
        try {
            return appleIdentityPort.verify(idToken, nonce);
        } catch (ClientException e) {
            log.warn("Apple login rejected, id token verification failed", e);
            throw new AppleLoginFailedValidationException();
        }
    }
}
