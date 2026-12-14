package com.wispnote.backend.adapter.note.jpa;

import com.wispnote.backend.adapter.common.exception.EntityNotFoundException;
import com.wispnote.backend.adapter.note.converter.EnrichmentStatusConverter;
import com.wispnote.backend.adapter.note.converter.NoteKindConverter;
import com.wispnote.backend.adapter.note.jpa.entity.NoteEntity;
import com.wispnote.backend.adapter.note.jpa.entity.NoteHistoricWeekdayVolumeProjection;
import com.wispnote.backend.adapter.note.jpa.entity.NoteWeekdayVolumeProjection;
import com.wispnote.backend.adapter.note.jpa.repository.NoteRepository;
import com.wispnote.backend.adapter.common.util.PaginationUtil;
import com.wispnote.backend.application.common.model.Paginated;
import com.wispnote.backend.application.common.model.PaginationInfo;
import com.wispnote.backend.application.embedding.model.Embedding;
import com.wispnote.backend.application.note.model.Note;
import com.wispnote.backend.application.note.model.NoteFilter;
import com.wispnote.backend.application.note.model.NoteVolumeBucket;
import com.wispnote.backend.application.note.port.NotePort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.wispnote.backend.adapter.common.jpa.specification.CommonSpecification.isNotDeleted;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.belongsToMember;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.belongsToNoteGroup;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.kind;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.matchesSearch;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.orderedBySimilarity;
import static com.wispnote.backend.adapter.note.jpa.specification.NoteSpecification.sourceId;
import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
public class NoteJpaAdapter implements NotePort {

    private final NoteRepository noteRepository;

    @Override
    public Note create(Note note) {
        var entity = new NoteEntity();
        entity.setMemberId(note.memberId());
        entity.setSourceId(note.sourceId());
        entity.setKind(NoteKindConverter.jpa.fromEnum(note.kind()));
        entity.setSelectedText(note.selectedText());
        entity.setUserNote(note.userNote());
        entity.setContextBefore(note.contextBefore());
        entity.setContextAfter(note.contextAfter());
        entity.setSection(note.section());
        entity.setPageNumber(note.pageNumber());
        entity.setLocation(note.location());
        entity.setWindowTitle(note.windowTitle());
        entity.setEnrichmentStatus(EnrichmentStatusConverter.jpa.fromEnum(note.enrichmentStatus()));
        entity.setRawCapture(note.rawCapture());

        return noteRepository.save(entity).toModel();
    }

    @Override
    public Note update(Note note) {
        var entity = noteRepository.findByIdAndMemberIdAndDeletedFalse(note.id(), note.memberId())
                .orElseThrow(EntityNotFoundException::new);
        entity.setUserNote(note.userNote());

        return noteRepository.save(entity).toModel();
    }

    @Override
    public Optional<Note> findByIdAndMemberId(UUID id, UUID memberId) {
        return noteRepository.findByIdAndMemberIdAndDeletedFalse(id, memberId)
                .map(NoteEntity::toModel);
    }

    @Override
    public boolean existsByIdAndMemberId(UUID id, UUID memberId) {
        return noteRepository.existsByIdAndMemberIdAndDeletedFalse(id, memberId);
    }

    @Override
    public Paginated<Note> findAllByMemberId(UUID memberId, NoteFilter filter, PaginationInfo paginationInfo) {
        var specification = belongsToMember(memberId)
                .and(sourceId(filter.sourceId()))
                .and(kind(NoteKindConverter.jpa.fromEnum(filter.kind())))
                .and(matchesSearch(filter.search()))
                .and(belongsToNoteGroup(memberId, filter.noteGroupId()))
                .and(isNotDeleted());

        var page = noteRepository.findAll(
                specification,
                PaginationUtil.fromPaginationInfo(paginationInfo));

        return PaginationUtil.fromPage(page.map(NoteEntity::toModel));
    }

    @Override
    public Paginated<Note> findAllByMemberIdAndSimilarity(UUID memberId, NoteFilter filter, Embedding embedding,
                                                          double maxDistance, PaginationInfo paginationInfo) {
        var specification = belongsToMember(memberId)
                .and(sourceId(filter.sourceId()))
                .and(kind(NoteKindConverter.jpa.fromEnum(filter.kind())))
                .and(belongsToNoteGroup(memberId, filter.noteGroupId()))
                .and(isNotDeleted())
                .and(orderedBySimilarity(embedding.model(), embedding.vector(), maxDistance));

        var page = noteRepository.findAll(
                specification,
                PageRequest.of(paginationInfo.page(), paginationInfo.size()));

        return PaginationUtil.fromPage(page.map(NoteEntity::toModel));
    }

    @Override
    public void deleteByIdAndMemberId(UUID id, UUID memberId) {
            log.info("Deleting note by {}, {}", kv("id", id), kv("memberId", memberId));
            var note = noteRepository.findByIdAndMemberIdAndDeletedFalse(id, memberId)
                            .orElseThrow(EntityNotFoundException::new);
            note.setDeleted(true);
            noteRepository.save(note);
    }

    @Override
    public Map<DayOfWeek, Long> countCurrentWeekByWeekday(UUID memberId, ZoneId zone, Instant from, Instant to) {
        return noteRepository.countCurrentWeekGroupedByWeekday(memberId, zone.getId(), from, to).stream()
                .collect(Collectors.toMap(
                        projection -> DayOfWeek.of(projection.getDayOfWeek()),
                        NoteWeekdayVolumeProjection::getTotal));
    }

    @Override
    public List<NoteVolumeBucket> countHistoryByWeekday(UUID memberId, ZoneId zone, Instant weekStart) {
        return noteRepository.countHistoryGroupedByWeekday(memberId, zone.getId(), weekStart).stream()
                .map(NoteHistoricWeekdayVolumeProjection::toModel)
                .toList();
    }

    @Override
    public long countSince(UUID memberId, Instant from) {
        return noteRepository.countByMemberIdSince(memberId, from);
    }
}
