package com.wispnote.backend.application.automation.model;

import com.wispnote.backend.application.automation.enums.AutomationActionType;

import java.time.Instant;
import java.util.UUID;

public record Automation(UUID id,
                         UUID memberId,
                         String ruleText,
                         Boolean enabled,
                         AutomationActionType actionType,
                         String condition,
                         UUID requiredGroupId,
                         String requiredGroupTitle,
                         Instant createdAt,
                         Instant updatedAt) {

    public boolean isManual() {
        return ruleText == null;
    }

    public Automation withEnabled(Boolean enabled) {
        return new Automation(id,
                memberId,
                ruleText,
                enabled,
                actionType,
                condition,
                requiredGroupId,
                requiredGroupTitle,
                createdAt,
                updatedAt);
    }

    public Automation withRuleText(String ruleText) {
        if (ruleText.equals(this.ruleText)) {
            return this;
        }
        return new Automation(id, memberId, ruleText, enabled, null, null, null, null, createdAt, updatedAt);
    }

    public Automation withCondition(String condition) {
        return new Automation(id,
                memberId,
                ruleText,
                enabled,
                actionType,
                condition,
                requiredGroupId,
                requiredGroupTitle,
                createdAt,
                updatedAt);
    }

    public Automation withAction(AutomationActionUpdate actionUpdate) {
        return new Automation(id,
                memberId,
                ruleText,
                enabled,
                actionUpdate.actionType(),
                actionUpdate.condition(),
                actionUpdate.requiredGroupId(),
                actionUpdate.requiredGroupTitle(),
                createdAt,
                updatedAt);
    }
}
