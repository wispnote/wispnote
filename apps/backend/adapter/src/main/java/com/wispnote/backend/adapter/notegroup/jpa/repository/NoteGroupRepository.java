package com.wispnote.backend.adapter.notegroup.jpa.repository;

import com.wispnote.backend.adapter.notegroup.jpa.entity.NoteGroupEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NoteGroupRepository extends JpaRepository<NoteGroupEntity, UUID>, JpaSpecificationExecutor<NoteGroupEntity> {
    Optional<NoteGroupEntity> findByIdAndMemberIdAndDeletedFalse(UUID id, UUID memberId);

    boolean existsByIdAndMemberIdAndDeletedFalse(UUID id, UUID memberId);

    long countByMemberIdAndDeletedFalse(UUID memberId);

    @Query("""
            SELECT ng
            FROM NoteGroupEntity ng
            JOIN NoteGroupNoteEntity ngn ON ngn.noteGroupId = ng.id
            WHERE ngn.noteId = :noteId
              AND ngn.deleted = false
              AND ng.memberId = :memberId
              AND ng.deleted = false
            ORDER BY ng.createdAt DESC
            """)
    List<NoteGroupEntity> findAllByMemberIdAndNoteId(UUID memberId, UUID noteId);
}
