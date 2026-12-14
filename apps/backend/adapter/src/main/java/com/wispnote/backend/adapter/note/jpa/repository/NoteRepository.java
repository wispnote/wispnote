package com.wispnote.backend.adapter.note.jpa.repository;

import com.wispnote.backend.adapter.note.jpa.entity.NoteEntity;
import com.wispnote.backend.adapter.note.jpa.entity.NoteHistoricWeekdayVolumeProjection;
import com.wispnote.backend.adapter.note.jpa.entity.NoteWeekdayVolumeProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NoteRepository extends JpaRepository<NoteEntity, UUID>, JpaSpecificationExecutor<NoteEntity> {
    Optional<NoteEntity> findByIdAndMemberIdAndDeletedFalse(UUID id, UUID memberId);

    boolean existsByIdAndMemberIdAndDeletedFalse(UUID id, UUID memberId);

    @Query(nativeQuery = true, value = """
            SELECT CAST(EXTRACT(ISODOW FROM (n.created_at AT TIME ZONE CAST(:timezone AS TEXT))) AS INTEGER) AS "dayOfWeek",
                   COUNT(*) AS "total"
            FROM note n
            WHERE n.member_id = :memberId
                AND n.deleted IS FALSE
                AND n.created_at >= :from
                AND n.created_at < :to
            GROUP BY 1
            """)
    List<NoteWeekdayVolumeProjection> countCurrentWeekGroupedByWeekday(UUID memberId,
                                                                       String timezone,
                                                                       Instant from,
                                                                       Instant to);

    @Query(nativeQuery = true, value = """
            SELECT CAST(EXTRACT(ISODOW FROM (n.created_at AT TIME ZONE CAST(:timezone AS TEXT))) AS INTEGER) AS "dayOfWeek",
                   COUNT(*) AS "total",
                   MIN(n.created_at) AS "earliestNote"
            FROM note n
            WHERE n.member_id = :memberId
                AND n.deleted IS FALSE
                AND n.created_at < :weekStart
            GROUP BY 1
            """)
    List<NoteHistoricWeekdayVolumeProjection> countHistoryGroupedByWeekday(UUID memberId,
                                                                           String timezone,
                                                                           Instant weekStart);

    @Query(nativeQuery = true, value = """
            SELECT COUNT(*)
            FROM note n
            WHERE n.member_id = :memberId
                AND n.deleted IS FALSE
                AND n.created_at >= :from
            """)
    long countByMemberIdSince(UUID memberId, Instant from);
}
