package com.wispnote.backend.application.notegroup.exception;

import com.wispnote.backend.application.common.exception.ValidationException;

public class NoteGroupLimitReachedValidationException extends ValidationException {
    public NoteGroupLimitReachedValidationException(int maxNoteGroups) {
        super("errors.noteGroup.limitReached", String.valueOf(maxNoteGroups));
    }
}
