package com.wispnote.backend.application.noteembedding.port;

import com.wispnote.backend.application.noteembedding.model.NoteEmbedding;

import java.util.Optional;
import java.util.UUID;

public interface NoteEmbeddingPort {
    Optional<NoteEmbedding> findByNoteId(UUID noteId);

    NoteEmbedding create(NoteEmbedding noteEmbedding);

    NoteEmbedding update(NoteEmbedding noteEmbedding);
}
