package com.wispnote.backend.application.auth;

import com.wispnote.backend.application.auth.exception.AppleLoginFailedValidationException;
import com.wispnote.backend.application.auth.model.AppleIdentity;
import com.wispnote.backend.application.emailverification.service.EmailVerificationService;
import com.wispnote.backend.application.member.MemberAccessService;
import com.wispnote.backend.application.member.model.Member;
import com.wispnote.backend.application.member.port.MemberPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppleMemberService {

    private final MemberPort memberPort;
    private final EmailVerificationService emailVerificationService;
    private final MemberAccessService memberAccessService;

    @Transactional
    public Member resolve(AppleIdentity identity) {
        return memberPort.findByAppleId(identity.subject())
                .orElseGet(() -> linkOrCreate(identity));
    }

    private Member linkOrCreate(AppleIdentity identity) {
        if (identity.email() == null || identity.email().isBlank()) {
            log.info("Apple login rejected, no email for a new Apple account {}", kv("subject", identity.subject()));
            throw new AppleLoginFailedValidationException();
        }

        if (!identity.emailVerified()) {
            log.info("Apple login rejected, email not verified at Apple {}", kv("email", identity.email()));
            throw new AppleLoginFailedValidationException();
        }

        var existing = memberPort.findByEmail(identity.email());

        if (existing.isPresent() && existing.get().appleId() != null) {
            log.warn("Apple login rejected, member is linked to another Apple account {}", kv("memberId", existing.get().id()));
            throw new AppleLoginFailedValidationException();
        }

        if (existing.isPresent() && existing.get().isEmailVerified()) {
            log.info("Linking Apple account to member {}", kv("memberId", existing.get().id()));
            memberPort.linkApple(existing.get().id(), identity.subject());
            return existing.get();
        }

        existing.ifPresent(unverified -> {
            log.info("Replacing unverified member {}", kv("memberId", unverified.id()));
            emailVerificationService.invalidatePending(unverified.id());
            memberPort.delete(unverified.id());
        });

        log.info("Creating member from Apple account {}", kv("email", identity.email()));
        var accessStatus = memberAccessService.resolveInitialStatus();

        return memberPort.createWithApple(identity.email(), identity.subject(), Instant.now(), accessStatus);
    }
}
