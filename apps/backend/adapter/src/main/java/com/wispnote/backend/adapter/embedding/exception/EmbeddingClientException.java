package com.wispnote.backend.adapter.embedding.exception;

import com.wispnote.backend.application.common.exception.ClientException;

public class EmbeddingClientException extends ClientException {

    public EmbeddingClientException(String message, Throwable cause) {
        super(message, cause);
    }
}
