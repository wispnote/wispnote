package com.wispnote.backend.adapter.notegroup.rest.response;

import com.wispnote.backend.application.notegroup.model.NoteGroup;

import java.util.UUID;

public record NoteGroupReferenceResponse(UUID id,
                                         String title) {

    public static NoteGroupReferenceResponse from(NoteGroup noteGroup) {
        return new NoteGroupReferenceResponse(noteGroup.id(), noteGroup.title());
    }
}
