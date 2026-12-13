package com.wispnote.backend.adapter.note.rest.request;

import com.wispnote.backend.application.note.model.NoteUpdate;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NoteUpdateRequest {

    @NotNull(message = "{validations.note.userNote.empty}")
    @Size(max = 5000, message = "{validations.note.userNote.tooLong}")
    private String userNote;

    public NoteUpdate toModel() {
        return new NoteUpdate(userNote);
    }
}
