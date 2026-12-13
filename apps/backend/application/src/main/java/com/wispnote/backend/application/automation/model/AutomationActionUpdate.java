package com.wispnote.backend.application.automation.model;

import com.wispnote.backend.application.automation.enums.AutomationActionType;

import java.util.UUID;

public record AutomationActionUpdate(String ruleText,
                                     AutomationActionType actionType,
                                     String condition,
                                     UUID requiredGroupId,
                                     String requiredGroupTitle) {
}
