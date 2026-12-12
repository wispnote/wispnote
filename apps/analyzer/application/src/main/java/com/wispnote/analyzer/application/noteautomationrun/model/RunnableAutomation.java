package com.wispnote.analyzer.application.noteautomationrun.model;

import com.wispnote.analyzer.application.automation.model.Automation;
import com.wispnote.analyzer.application.automation.enums.AutomationActionType;

import java.util.Optional;
import java.util.UUID;

public record RunnableAutomation(UUID automationId,
                                 AutomationActionType actionType,
                                 String condition,
                                 UUID requiredGroupId,
                                 String requiredGroupTitle) {

    public static Optional<RunnableAutomation> of(Automation automation) {
        if (!automation.isRunnable()) {
            return Optional.empty();
        }

        return Optional.of(new RunnableAutomation(
                automation.id(),
                automation.actionType(),
                automation.condition(),
                automation.requiredGroupId(),
                automation.requiredGroupTitle()));
    }
}
