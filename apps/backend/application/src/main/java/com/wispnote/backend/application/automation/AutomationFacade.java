package com.wispnote.backend.application.automation;

import com.wispnote.backend.application.automation.event.AutomationCreatedEvent;
import com.wispnote.backend.application.automation.event.AutomationUpdatedEvent;
import com.wispnote.backend.application.automation.exception.AutomationDefinitionInvalidValidationException;
import com.wispnote.backend.application.automation.exception.AutomationEnabledLimitReachedValidationException;
import com.wispnote.backend.application.automation.exception.AutomationNotFoundBusinessException;
import com.wispnote.backend.application.automation.model.Automation;
import com.wispnote.backend.application.automation.model.AutomationActionUpdate;
import com.wispnote.backend.application.automation.model.AutomationCreate;
import com.wispnote.backend.application.automation.model.AutomationFilter;
import com.wispnote.backend.application.automation.model.AutomationPage;
import com.wispnote.backend.application.automation.model.AutomationSuggestion;
import com.wispnote.backend.application.automation.model.AutomationUpdate;
import com.wispnote.backend.application.automation.port.AutomationPort;
import com.wispnote.backend.application.automation.port.AutomationSuggestionPort;
import com.wispnote.backend.application.automationcheckrun.model.AutomationCheckRun;
import com.wispnote.backend.application.automationcheckrun.port.AutomationCheckRunPort;
import com.wispnote.backend.application.common.exception.ClientException;
import com.wispnote.backend.application.common.model.PaginationInfo;
import com.wispnote.backend.application.messagepublisher.model.AutomationChangedMessage;
import com.wispnote.backend.application.notegroup.exception.NoteGroupNotFoundBusinessException;
import com.wispnote.backend.application.notegroup.port.NoteGroupPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class AutomationFacade {

    private static final int MAX_SUGGESTIONS = 3;
    private static final int MAX_ENABLED = 15;

    private final AutomationPort automationPort;
    private final AutomationSuggestionPort automationSuggestionPort;
    private final AutomationCheckRunPort automationCheckRunPort;
    private final NoteGroupPort noteGroupPort;
    private final ApplicationEventPublisher applicationEventPublisher;

    @Transactional
    public Automation create(UUID memberId, AutomationCreate create) {
        if (automationPort.countEnabledByMemberId(memberId) >= MAX_ENABLED) {
            throw new AutomationEnabledLimitReachedValidationException(MAX_ENABLED);
        }

        if (create.isManual()) {
            var noteGroup = noteGroupPort.findByIdAndMemberId(create.requiredGroupId(), memberId)
                    .orElseThrow(NoteGroupNotFoundBusinessException::new);

            log.info("Manual automation is being created {} {} {}",
                    kv("memberId", memberId),
                    kv("actionType", create.actionType()),
                    kv("requiredGroupId", create.requiredGroupId()));
            return automationPort.create(create.toManualAutomation(memberId, noteGroup.noteGroup().title()));
        }

        if (!create.isFreeText()) {
            throw new AutomationDefinitionInvalidValidationException();
        }

        var automation = automationPort.create(create.toAutomation(memberId));
        applicationEventPublisher.publishEvent(new AutomationCreatedEvent(AutomationChangedMessage.created(automation)));

        return automation;
    }

    public AutomationPage list(UUID memberId, AutomationFilter filter, PaginationInfo paginationInfo) {
        var page = automationPort.findAllByMemberId(memberId, filter, paginationInfo);
        var automationIds = page.getContent().stream().map(Automation::id).toList();

        List<AutomationCheckRun> checkRuns;
        try {
            checkRuns = automationCheckRunPort.findAllByMemberIdAndAutomationIds(memberId, automationIds);
        } catch (ClientException e) {
            log.warn("Automation check runs could not be retrieved, listing without them {}", kv("memberId", memberId));
            checkRuns = List.of();
        }

        return new AutomationPage(page, automationPort.countEnabledByMemberId(memberId), checkRuns);
    }

    public List<Automation> listAll(UUID memberId, AutomationFilter filter) {
        log.info("Retrieving all automations {} {}", kv("memberId", memberId), kv("enabled", filter.enabled()));
        return automationPort.findAllByMemberId(memberId, filter);
    }

    public List<AutomationSuggestion> suggestions(UUID memberId) {
        if (automationPort.existsByMemberId(memberId)) {
            return List.of();
        }

        return automationSuggestionPort.findAll(MAX_SUGGESTIONS);
    }

    public Automation retrieve(UUID memberId, UUID automationId) {
        return automationPort.findByIdAndMemberId(automationId, memberId)
                .orElseThrow(AutomationNotFoundBusinessException::new);
    }

    @Transactional
    public Automation update(UUID memberId, UUID automationId, AutomationUpdate update) {
        var current = retrieve(memberId, automationId);

        var enabled = update.enabled() != null ? update.enabled() : current.enabled();

        if (enabled && !current.enabled() && automationPort.countEnabledByMemberId(memberId) >= MAX_ENABLED) {
            throw new AutomationEnabledLimitReachedValidationException(MAX_ENABLED);
        }

        log.info("Automation is being updated {} {}", kv("memberId", memberId), kv("automationId", automationId));

        if (current.isManual()) {
            var condition = update.condition() != null ? update.condition() : current.condition();
            return automationPort.update(current.withEnabled(enabled).withCondition(condition));
        }

        var ruleText = update.ruleText() != null ? update.ruleText() : current.ruleText();
        var updated = automationPort.update(current.withEnabled(enabled).withRuleText(ruleText));

        applicationEventPublisher.publishEvent(new AutomationUpdatedEvent(AutomationChangedMessage.updated(updated)));

        return updated;
    }

    @Transactional
    public Automation updateAction(UUID memberId, UUID automationId, AutomationActionUpdate actionUpdate) {
        var current = retrieve(memberId, automationId);

        if (current.isManual()) {
            log.info("Automation is manual, action update is skipped {} {}",
                    kv("memberId", memberId),
                    kv("automationId", automationId));
            return current;
        }

        if (!current.ruleText().equals(actionUpdate.ruleText())) {
            log.info("Automation rule text has changed, action update is skipped {} {}",
                    kv("memberId", memberId),
                    kv("automationId", automationId));
            return current;
        }

        log.info("Automation action is being updated {} {} {}",
                kv("memberId", memberId),
                kv("automationId", automationId),
                kv("actionType", actionUpdate.actionType()));
        return automationPort.update(current.withAction(actionUpdate));
    }

    public void delete(UUID memberId, UUID automationId) {
        retrieve(memberId, automationId);

        log.info("Automation is being deleted {} {}", kv("memberId", memberId), kv("automationId", automationId));
        automationPort.deleteByIdAndMemberId(automationId, memberId);
    }
}
