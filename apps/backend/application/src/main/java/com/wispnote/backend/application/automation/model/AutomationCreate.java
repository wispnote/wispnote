package com.wispnote.backend.application.automation.model;

import com.wispnote.backend.application.automation.enums.AutomationActionType;

import java.util.UUID;

public record AutomationCreate(String ruleText,
                               AutomationActionType actionType,
                               String condition,
                               UUID requiredGroupId) {

    public boolean isFreeText() {
        return ruleText != null && actionType == null;
    }

    public boolean isManual() {
        return ruleText == null && actionType != null && condition != null && requiredGroupId != null;
    }

    public Automation toAutomation(UUID memberId) {
        return new Automation(null, memberId, ruleText, true, null, null, null, null, null, null);
    }

    public Automation toManualAutomation(UUID memberId, String requiredGroupTitle) {
        return new Automation(null,
                memberId,
                null,
                true,
                actionType,
                condition,
                requiredGroupId,
                requiredGroupTitle,
                null,
                null);
    }
}
