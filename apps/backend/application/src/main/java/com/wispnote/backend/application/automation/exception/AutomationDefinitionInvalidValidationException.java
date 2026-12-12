package com.wispnote.backend.application.automation.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class AutomationDefinitionInvalidValidationException extends ValidationException {
    public AutomationDefinitionInvalidValidationException() {
        super("errors.automation.definitionInvalid");
    }
}
