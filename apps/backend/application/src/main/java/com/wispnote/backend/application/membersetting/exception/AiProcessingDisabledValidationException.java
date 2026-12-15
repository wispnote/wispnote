package com.wispnote.backend.application.membersetting.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class AiProcessingDisabledValidationException extends ValidationException {
    public AiProcessingDisabledValidationException() {
        super("errors.memberSetting.aiProcessingDisabled");
    }
}
