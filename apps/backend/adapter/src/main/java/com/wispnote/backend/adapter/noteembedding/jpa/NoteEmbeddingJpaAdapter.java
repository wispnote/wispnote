package com.wispnote.backend.adapter.noteembedding.jpa;

import com.wispnote.backend.adapter.common.exception.EntityNotFoundException;
import com.wispnote.backend.adapter.noteembedding.jpa.entity.NoteEmbeddingEntity;
import com.wispnote.backend.adapter.noteembedding.jpa.repository.NoteEmbeddingRepository;
import com.wispnote.backend.application.noteembedding.model.NoteEmbedding;
import com.wispnote.backend.application.noteembedding.port.NoteEmbeddingPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class NoteEmbeddingJpaAdapter implements NoteEmbeddingPort {

    private final NoteEmbeddingRepository noteEmbeddingRepository;

    @Override
    public Optional<NoteEmbedding> findByNoteId(UUID noteId) {
        return noteEmbeddingRepository.findByNoteIdAndDeletedFalse(noteId)
                .map(NoteEmbeddingEntity::toModel);
    }

    @Override
    public NoteEmbedding create(NoteEmbedding noteEmbedding) {
        var entity = new NoteEmbeddingEntity();
        entity.setNoteId(noteEmbedding.noteId());
        entity.setMemberId(noteEmbedding.memberId());
        entity.setModel(noteEmbedding.model());
        entity.setEmbedding(noteEmbedding.vector());

        return noteEmbeddingRepository.save(entity).toModel();
    }

    @Override
    public NoteEmbedding update(NoteEmbedding noteEmbedding) {
        var entity = noteEmbeddingRepository.findByNoteIdAndDeletedFalse(noteEmbedding.noteId())
                .orElseThrow(EntityNotFoundException::new);
        entity.setModel(noteEmbedding.model());
        entity.setEmbedding(noteEmbedding.vector());

        return noteEmbeddingRepository.save(entity).toModel();
    }
}
