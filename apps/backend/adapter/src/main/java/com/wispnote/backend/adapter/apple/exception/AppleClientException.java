package com.wispnote.backend.adapter.apple.exception;

import com.wispnote.backend.application.common.exception.ClientException;

public class AppleClientException extends ClientException {
    public AppleClientException(String message) {
        super(message);
    }

    public AppleClientException(String message, Throwable cause) {
        super(message, cause);
    }
}
