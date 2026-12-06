package com.wispnote.backend.application.membersetting;

import com.wispnote.backend.application.membersetting.model.MemberSetting;
import com.wispnote.backend.application.membersetting.model.MemberSettingUpdate;
import com.wispnote.backend.application.membersetting.port.MemberSettingPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberSettingFacade {

    private final MemberSettingPort memberSettingPort;

    public MemberSetting retrieve(UUID memberId) {
        log.info("Retrieving member setting for {}", kv("memberId", memberId));

        return memberSettingPort.findByMemberId(memberId)
                .orElseGet(() -> MemberSetting.defaults(memberId));
    }

    @Transactional
    public MemberSetting update(UUID memberId, MemberSettingUpdate update) {
        log.info("Updating member setting for {} with {}",
                kv("memberId", memberId),
                kv("semanticSearchEnabled", update.semanticSearchEnabled()));

        var current = memberSettingPort.findByMemberId(memberId);

        return current.isPresent()
                ? memberSettingPort.update(new MemberSetting(current.get().id(), memberId, update.semanticSearchEnabled()))
                : memberSettingPort.create(new MemberSetting(null, memberId, update.semanticSearchEnabled()));
    }
}
