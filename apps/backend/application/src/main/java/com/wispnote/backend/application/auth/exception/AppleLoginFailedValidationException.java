package com.wispnote.backend.application.auth.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class AppleLoginFailedValidationException extends ValidationException {
    private static final String ERROR_CODE = "APPLE_LOGIN_FAILED";

    public AppleLoginFailedValidationException() {
        super("errors.appleLogin.failed");
    }

    @Override
    public String getErrorCode() {
        return ERROR_CODE;
    }
}
