package com.wispnote.backend.application.membersetting;

import com.wispnote.backend.application.automation.event.AutomationUpdatedEvent;
import com.wispnote.backend.application.automation.model.AutomationFilter;
import com.wispnote.backend.application.automation.port.AutomationPort;
import com.wispnote.backend.application.membersetting.exception.AiProcessingDisabledValidationException;
import com.wispnote.backend.application.membersetting.model.MemberSetting;
import com.wispnote.backend.application.membersetting.model.MemberSettingUpdate;
import com.wispnote.backend.application.membersetting.port.MemberSettingPort;
import com.wispnote.backend.application.messagepublisher.model.AutomationChangedMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberSettingFacade {

    private final MemberSettingPort memberSettingPort;
    private final AutomationPort automationPort;
    private final ApplicationEventPublisher applicationEventPublisher;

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

        if (update.aiProcessingEnabled() == null && !current.isAiProcessingAllowed() && update.semanticSearchEnabled()) {
            throw new AiProcessingDisabledValidationException();
        }

        var updated = save(merge(current, update));

        if (!current.isAiProcessingAllowed() && updated.isAiProcessingAllowed()) {
            resumeUndecidedAutomations(memberId);
        }

        return updated;
    }

    private MemberSetting merge(MemberSetting current, MemberSettingUpdate update) {
        var aiProcessingEnabled = update.aiProcessingEnabled() != null
                ? update.aiProcessingEnabled()
                : current.aiProcessingEnabled();
        var semanticSearchEnabled = update.semanticSearchEnabled() && !Boolean.FALSE.equals(aiProcessingEnabled);

        return new MemberSetting(current.id(), current.memberId(), semanticSearchEnabled, aiProcessingEnabled);
    }

    private MemberSetting save(MemberSetting memberSetting) {
        return memberSetting.id() == null
                ? memberSettingPort.create(memberSetting)
                : memberSettingPort.update(memberSetting);
    }

    private void resumeUndecidedAutomations(UUID memberId) {
        automationPort.findAllByMemberId(memberId, new AutomationFilter(null, null)).stream()
                .filter(automation -> !automation.isManual() && automation.actionType() == null)
                .map(AutomationChangedMessage::updated)
                .map(AutomationUpdatedEvent::new)
                .forEach(applicationEventPublisher::publishEvent);
    }
}
