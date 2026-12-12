package com.wispnote.backend.adapter.automation.rest.request;

import com.wispnote.backend.application.automation.model.AutomationCreate;
import com.wispnote.backend.application.automation.enums.AutomationActionType;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class AutomationCreateRequest {

    private static final String NOT_BLANK = "(?s).*\\S.*";

    @Pattern(regexp = NOT_BLANK, message = "{validations.automation.ruleText.blank}")
    @Size(max = 500, message = "{validations.automation.ruleText.tooLong}")
    private String ruleText;

    private AutomationActionType actionType;

    @Pattern(regexp = NOT_BLANK, message = "{validations.automation.condition.blank}")
    @Size(max = 500, message = "{validations.automation.condition.tooLong}")
    private String condition;

    private UUID requiredGroupId;

    public AutomationCreate toModel() {
        return new AutomationCreate(ruleText, actionType, condition, requiredGroupId);
    }
}
