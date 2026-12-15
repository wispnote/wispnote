package com.wispnote.backend.application.member;

import com.wispnote.backend.application.auth.AppleTokenService;
import com.wispnote.backend.application.member.port.MemberPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberFacade {

    private final MemberPort memberPort;
    private final AppleTokenService appleTokenService;

    public void delete(UUID memberId) {
        log.info("Deleting account for {}", kv("memberId", memberId));

        appleTokenService.revokeAll(memberId);
        memberPort.delete(memberId);
    }
}
