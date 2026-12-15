package com.wispnote.backend.application.automation.service;

import com.wispnote.backend.application.automation.event.AutomationUpdatedEvent;
import com.wispnote.backend.application.automation.model.Automation;
import com.wispnote.backend.application.automation.model.AutomationFilter;
import com.wispnote.backend.application.automation.port.AutomationPort;
import com.wispnote.backend.application.messagepublisher.model.AutomationChangedMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class AutomationInterpretationService {

    private final AutomationPort automationPort;
    private final ApplicationEventPublisher applicationEventPublisher;

    public void requestForUninterpreted(UUID memberId) {
        var automations = automationPort.findAllByMemberId(memberId, new AutomationFilter(null, null)).stream()
                .filter(this::isUninterpreted)
                .toList();

        log.info("Requesting interpretation of automations {} {}", kv("memberId", memberId), kv("count", automations.size()));
        automations.forEach(automation ->
                applicationEventPublisher.publishEvent(new AutomationUpdatedEvent(AutomationChangedMessage.updated(automation))));
    }

    private boolean isUninterpreted(Automation automation) {
        return !automation.isManual() && automation.actionType() == null;
    }
}
