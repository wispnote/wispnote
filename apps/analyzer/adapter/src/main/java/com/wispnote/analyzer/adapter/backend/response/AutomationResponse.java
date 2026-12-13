package com.wispnote.analyzer.adapter.backend.response;

import com.wispnote.analyzer.application.automation.model.Automation;
import com.wispnote.analyzer.application.automation.enums.AutomationActionType;

import java.time.Instant;
import java.util.UUID;

public record AutomationResponse(UUID id,
                                 UUID memberId,
                                 String ruleText,
                                 Boolean enabled,
                                 AutomationActionType actionType,
                                 String condition,
                                 UUID requiredGroupId,
                                 String requiredGroupTitle,
                                 Instant createdAt,
                                 Instant updatedAt) {

    public Automation toModel() {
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
}
