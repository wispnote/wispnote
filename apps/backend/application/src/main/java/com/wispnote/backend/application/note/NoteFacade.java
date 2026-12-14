package com.wispnote.backend.application.note;

import com.wispnote.backend.application.common.model.Paginated;
import com.wispnote.backend.application.common.model.PaginationInfo;
import com.wispnote.backend.application.messagepublisher.model.NoteChangedMessage;
import com.wispnote.backend.application.note.event.NoteCreatedEvent;
import com.wispnote.backend.application.note.event.NoteDeletedEvent;
import com.wispnote.backend.application.note.event.NoteUpdatedEvent;
import com.wispnote.backend.application.note.exception.NoteEmptyValidationException;
import com.wispnote.backend.application.note.exception.NoteNotFoundBusinessException;
import com.wispnote.backend.application.note.model.Note;
import com.wispnote.backend.application.note.model.NoteCapture;
import com.wispnote.backend.application.note.model.NoteDetail;
import com.wispnote.backend.application.note.model.NoteFilter;
import com.wispnote.backend.application.note.model.NoteUpdate;
import com.wispnote.backend.application.note.model.NoteVolumeChart;
import com.wispnote.backend.application.note.port.NotePort;
import com.wispnote.backend.application.note.service.NoteVolumeService;
import com.wispnote.backend.application.noteembedding.service.SemanticSearchService;
import com.wispnote.backend.application.notegroup.port.NoteGroupPort;
import com.wispnote.backend.application.source.port.SourcePort;
import com.wispnote.backend.application.source.service.SourceKeyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneId;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteFacade {

    private static final double SEMANTIC_MAX_DISTANCE = 0.7;

    private final SourcePort sourcePort;
    private final NotePort notePort;
    private final NoteGroupPort noteGroupPort;
    private final SemanticSearchService semanticSearchService;
    private final NoteVolumeService noteVolumeService;
    private final ApplicationEventPublisher applicationEventPublisher;

    @Transactional
    public Note create(UUID memberId, NoteCapture capture) {
        var key = SourceKeyService.resolve(capture.source());
        var source = sourcePort.upsertByMemberIdAndKey(memberId, key, capture.source());

        var note = notePort.create(capture.toNote(memberId, source.id()));
        applicationEventPublisher.publishEvent(new NoteCreatedEvent(NoteChangedMessage.created(note)));

        return note;
    }

    public Paginated<Note> list(UUID memberId, NoteFilter filter, PaginationInfo paginationInfo) {
        var embedding = semanticSearchService.embedSearch(memberId, filter);

        if (embedding.isEmpty()) {
            return notePort.findAllByMemberId(memberId, filter, paginationInfo);
        }

        return notePort.findAllByMemberIdAndSimilarity(
                memberId, filter, embedding.get(), SEMANTIC_MAX_DISTANCE, paginationInfo);
    }

    public Note retrieve(UUID memberId, UUID noteId) {
        return notePort.findByIdAndMemberId(noteId, memberId)
                .orElseThrow(NoteNotFoundBusinessException::new);
    }

    public NoteDetail retrieveDetail(UUID memberId, UUID noteId) {
        var note = retrieve(memberId, noteId);
        var noteGroups = noteGroupPort.findAllByMemberIdAndNoteId(memberId, noteId);

        return new NoteDetail(note, noteGroups);
    }

    public NoteVolumeChart retrieveVolume(UUID memberId, ZoneId zone) {
        return noteVolumeService.retrieveWeeklyVolume(memberId, zone);
    }

    @Transactional
    public Note update(UUID memberId, UUID noteId, NoteUpdate update) {
        var current = retrieve(memberId, noteId);

        if (update.userNote().equals(current.userNote())) {
            return current;
        }

        if (update.userNote().isBlank() && current.selectedText().isBlank()) {
            throw new NoteEmptyValidationException();
        }

        log.info("Note is being updated {} {}", kv("memberId", memberId), kv("noteId", noteId));
        var updated = notePort.update(current.withUserNote(update.userNote()));
        applicationEventPublisher.publishEvent(new NoteUpdatedEvent(NoteChangedMessage.updated(updated)));

        return updated;
    }

    @Transactional
    public void delete(UUID memberId, UUID noteId) {
        var note = retrieve(memberId, noteId);

        log.info("Note is being deleted {} {}", kv("memberId", memberId), kv("noteId", noteId));
        notePort.deleteByIdAndMemberId(noteId, memberId);
        applicationEventPublisher.publishEvent(new NoteDeletedEvent(NoteChangedMessage.deleted(note)));
    }
}
