package com.wispnote.backend.application.note.port;

import com.wispnote.backend.application.common.model.Paginated;
import com.wispnote.backend.application.common.model.PaginationInfo;
import com.wispnote.backend.application.embedding.model.Embedding;
import com.wispnote.backend.application.note.model.Note;
import com.wispnote.backend.application.note.model.NoteFilter;
import com.wispnote.backend.application.note.model.NoteVolumeBucket;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

public interface NotePort {
    Note create(Note note);

    Note update(Note note);

    Optional<Note> findByIdAndMemberId(UUID id, UUID memberId);

    boolean existsByIdAndMemberId(UUID id, UUID memberId);

    Paginated<Note> findAllByMemberId(UUID memberId, NoteFilter filter, PaginationInfo paginationInfo);

    Paginated<Note> findAllByMemberIdAndSimilarity(UUID memberId, NoteFilter filter, Embedding embedding,
                                                   double maxDistance, PaginationInfo paginationInfo);

    void deleteByIdAndMemberId(UUID id, UUID memberId);

    Map<DayOfWeek, Long> countCurrentWeekByWeekday(UUID memberId, ZoneId zone, Instant from, Instant to);

    List<NoteVolumeBucket> countHistoryByWeekday(UUID memberId, ZoneId zone, Instant weekStart);

    long countSince(UUID memberId, Instant from);
}
