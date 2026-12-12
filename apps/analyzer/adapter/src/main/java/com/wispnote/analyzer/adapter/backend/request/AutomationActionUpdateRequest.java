package com.wispnote.analyzer.adapter.backend.request;

import com.wispnote.analyzer.application.automation.model.Automation;
import com.wispnote.analyzer.application.automation.enums.AutomationActionType;

import java.util.UUID;

public record AutomationActionUpdateRequest(String ruleText,
                                            AutomationActionType actionType,
                                            String condition,
                                            UUID requiredGroupId,
                                            String requiredGroupTitle) {

    public static AutomationActionUpdateRequest from(Automation automation) {
        return new AutomationActionUpdateRequest(automation.ruleText(),
                automation.actionType(),
                automation.condition(),
                automation.requiredGroupId(),
                automation.requiredGroupTitle());
    }
}
