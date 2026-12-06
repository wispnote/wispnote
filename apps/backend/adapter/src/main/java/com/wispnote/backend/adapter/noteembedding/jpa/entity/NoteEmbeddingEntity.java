package com.wispnote.backend.adapter.noteembedding.jpa.entity;

import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity;
import com.wispnote.backend.application.noteembedding.model.NoteEmbedding;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Array;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "note_embedding")
public class NoteEmbeddingEntity extends BaseEntity {

    @Column(nullable = false)
    private UUID noteId;

    @Column(nullable = false)
    private UUID memberId;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.VECTOR)
    @Array(length = 1536)
    private List<Float> embedding;

    public NoteEmbedding toModel() {
        return new NoteEmbedding(getId(),
                noteId,
                memberId,
                model,
                embedding);
    }
}
