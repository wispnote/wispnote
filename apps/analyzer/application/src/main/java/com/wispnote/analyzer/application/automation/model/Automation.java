package com.wispnote.analyzer.application.automation.model;

import com.wispnote.analyzer.application.automation.enums.AutomationActionType;
import org.apache.commons.lang3.StringUtils;

import java.time.Instant;
import java.util.Objects;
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

    public boolean hasNoRuleText() {
        return StringUtils.isBlank(ruleText);
    }

    public boolean isRunnable() {
        return Boolean.TRUE.equals(enabled) && actionType != null;
    }

    public boolean hasSameAction(Automation other) {
        return actionType == other.actionType()
                && Objects.equals(condition, other.condition())
                && Objects.equals(requiredGroupId, other.requiredGroupId())
                && Objects.equals(requiredGroupTitle, other.requiredGroupTitle());
    }

    public Automation withAction(AutomationActionType actionType,
                                 String condition,
                                 UUID requiredGroupId,
                                 String requiredGroupTitle) {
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

    public Automation withoutAction() {
        return new Automation(id, memberId, ruleText, enabled, null, null, null, null, createdAt, updatedAt);
    }
}
