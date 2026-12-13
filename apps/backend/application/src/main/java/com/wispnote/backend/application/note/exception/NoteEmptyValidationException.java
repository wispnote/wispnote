package com.wispnote.backend.application.note.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class NoteEmptyValidationException extends ValidationException {
    public NoteEmptyValidationException() {
        super("errors.note.empty");
    }
}
