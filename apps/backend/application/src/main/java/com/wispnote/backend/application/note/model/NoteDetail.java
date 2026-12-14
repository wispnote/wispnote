package com.wispnote.backend.application.note.model;

import com.wispnote.backend.application.notegroup.model.NoteGroup;

import java.util.List;

public record NoteDetail(Note note, List<NoteGroup> noteGroups) {
}
