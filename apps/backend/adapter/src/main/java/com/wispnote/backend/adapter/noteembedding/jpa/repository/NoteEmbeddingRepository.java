package com.wispnote.backend.adapter.noteembedding.jpa.repository;

import com.wispnote.backend.adapter.noteembedding.jpa.entity.NoteEmbeddingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface NoteEmbeddingRepository extends JpaRepository<NoteEmbeddingEntity, UUID> {
    Optional<NoteEmbeddingEntity> findByNoteIdAndDeletedFalse(UUID noteId);
}
