package com.wispnote.backend.adapter.note.rest.response;

import com.wispnote.backend.adapter.notegroup.rest.response.NoteGroupReferenceResponse;
import com.wispnote.backend.application.note.enums.EnrichmentStatus;
import com.wispnote.backend.application.note.enums.NoteKind;
import com.wispnote.backend.application.note.model.NoteDetail;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record NoteDetailResponse(UUID id,
                                 UUID sourceId,
                                 NoteKind kind,
                                 String selectedText,
                                 String userNote,
                                 String contextBefore,
                                 String contextAfter,
                                 String section,
                                 Integer pageNumber,
                                 Map<String, Object> location,
                                 String windowTitle,
                                 EnrichmentStatus enrichmentStatus,
                                 Instant createdAt,
                                 List<NoteGroupReferenceResponse> noteGroups) {

    public static NoteDetailResponse from(NoteDetail noteDetail) {
        var note = noteDetail.note();

        return new NoteDetailResponse(note.id(),
                note.sourceId(),
                note.kind(),
                note.selectedText(),
                note.userNote(),
                note.contextBefore(),
                note.contextAfter(),
                note.section(),
                note.pageNumber(),
                note.location(),
                note.windowTitle(),
                note.enrichmentStatus(),
                note.createdAt(),
                noteDetail.noteGroups().stream().map(NoteGroupReferenceResponse::from).toList());
    }
}
