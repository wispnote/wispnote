package com.wispnote.backend.application.common.exception;

public class TimeZoneInvalidValidationException extends ValidationException {
    public TimeZoneInvalidValidationException() {
        super("errors.timeZone.invalid");
    }
}
