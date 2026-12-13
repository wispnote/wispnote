package com.wispnote.backend.adapter.automation.rest.request;

import com.wispnote.backend.application.automation.model.AutomationUpdate;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AutomationUpdateRequest {

    private static final String NOT_BLANK = "(?s).*\\S.*";

    @Pattern(regexp = NOT_BLANK, message = "{validations.automation.ruleText.blank}")
    @Size(max = 500, message = "{validations.automation.ruleText.tooLong}")
    private String ruleText;

    @Pattern(regexp = NOT_BLANK, message = "{validations.automation.condition.blank}")
    @Size(max = 500, message = "{validations.automation.condition.tooLong}")
    private String condition;

    private Boolean enabled;

    public AutomationUpdate toModel() {
        return new AutomationUpdate(ruleText, condition, enabled);
    }
}
