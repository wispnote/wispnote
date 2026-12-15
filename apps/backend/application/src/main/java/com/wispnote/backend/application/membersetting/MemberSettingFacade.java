package com.wispnote.backend.application.membersetting;

import com.wispnote.backend.application.automation.service.AutomationInterpretationService;
import com.wispnote.backend.application.membersetting.exception.AiProcessingDisabledValidationException;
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
    private final AutomationInterpretationService automationInterpretationService;

    public MemberSetting retrieve(UUID memberId) {
        log.info("Retrieving member setting for {}", kv("memberId", memberId));

        return memberSettingPort.findByMemberId(memberId)
                .orElseGet(() -> MemberSetting.defaults(memberId));
    }

    @Transactional
    public MemberSetting update(UUID memberId, MemberSettingUpdate update) {
        log.info("Updating member setting for {} with {} {}",
                kv("memberId", memberId),
                kv("semanticSearchEnabled", update.semanticSearchEnabled()),
                kv("aiProcessingEnabled", update.aiProcessingEnabled()));

        var current = memberSettingPort.findByMemberId(memberId)
                .orElseGet(() -> MemberSetting.defaults(memberId));

        var next = merge(current, update);

        if (next.semanticSearchEnabled() && !next.isAiProcessingAllowed()) {
            throw new AiProcessingDisabledValidationException();
        }

        var updated = save(next);

        if (!current.isAiProcessingAllowed() && updated.isAiProcessingAllowed()) {
            automationInterpretationService.requestForUninterpreted(memberId);
        }

        return updated;
    }

    private MemberSetting merge(MemberSetting current, MemberSettingUpdate update) {
        var aiProcessingEnabled = update.aiProcessingEnabled() != null
                ? update.aiProcessingEnabled()
                : current.aiProcessingEnabled();

        return new MemberSetting(current.id(), current.memberId(), update.semanticSearchEnabled(), aiProcessingEnabled);
    }

    private MemberSetting save(MemberSetting memberSetting) {
        return memberSetting.id() == null
                ? memberSettingPort.create(memberSetting)
                : memberSettingPort.update(memberSetting);
    }
}
