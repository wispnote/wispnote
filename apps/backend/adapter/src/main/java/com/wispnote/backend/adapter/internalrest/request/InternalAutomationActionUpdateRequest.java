package com.wispnote.backend.adapter.internalrest.request;

import com.wispnote.backend.application.automation.model.AutomationActionUpdate;
import com.wispnote.backend.application.automation.enums.AutomationActionType;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class InternalAutomationActionUpdateRequest {

    private String ruleText;

    private AutomationActionType actionType;

    private String condition;

    private UUID requiredGroupId;

    private String requiredGroupTitle;

    public AutomationActionUpdate toModel() {
        return new AutomationActionUpdate(ruleText, actionType, condition, requiredGroupId, requiredGroupTitle);
    }
}
