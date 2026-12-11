package com.wispnote.backend.application.auth.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class GoogleAccountNotFoundValidationException extends ValidationException {
    private static final String ERROR_CODE = "GOOGLE_ACCOUNT_NOT_FOUND";

    public GoogleAccountNotFoundValidationException() {
        super("errors.googleLogin.accountNotFound");
    }

    @Override
    public String getErrorCode() {
        return ERROR_CODE;
    }
}
