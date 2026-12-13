package com.wispnote.backend.application.notegroup;

import com.wispnote.backend.application.automation.port.AutomationPort;
import com.wispnote.backend.application.notegroup.exception.NoteGroupLimitReachedValidationException;
import com.wispnote.backend.application.notegroup.exception.NoteGroupNotFoundBusinessException;
import com.wispnote.backend.application.notegroup.model.CreateNoteGroupCommand;
import com.wispnote.backend.application.notegroup.model.NoteGroup;
import com.wispnote.backend.application.notegroup.model.NoteGroupFilter;
import com.wispnote.backend.application.notegroup.model.NoteGroupSummary;
import com.wispnote.backend.application.notegroup.port.NoteGroupPort;
import com.wispnote.backend.application.notegroup.service.NoteGroupMembershipService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteGroupFacade {

    private static final int MAX_NOTE_GROUPS = 15;

    private final NoteGroupPort noteGroupPort;
    private final AutomationPort automationPort;
    private final NoteGroupMembershipService noteGroupMembershipService;

    public NoteGroupSummary create(UUID memberId, CreateNoteGroupCommand createNoteGroupCommand) {
        if (noteGroupPort.countByMemberId(memberId) >= MAX_NOTE_GROUPS) {
            throw new NoteGroupLimitReachedValidationException(MAX_NOTE_GROUPS);
        }

        log.info("Creating note group for {} with {}, {}",
                kv("memberId", memberId),
                kv("title", createNoteGroupCommand.title()),
                kv("description", createNoteGroupCommand.description()));

        var noteGroup = noteGroupPort.create(createNoteGroupCommand.toModel(memberId));
        return NoteGroupSummary.empty(noteGroup);
    }

    public List<NoteGroup> listAll(UUID memberId) {
        log.info("Retrieving all note groups for {}", kv("memberId", memberId));
        return noteGroupPort.findAllByMemberId(memberId);
    }

    public List<NoteGroupSummary> listWithSummary(UUID memberId, NoteGroupFilter filter) {
        log.info("Retrieving note group for {} with {}",
                kv("memberId", memberId),
                kv("search", filter.search()));

        return noteGroupPort.findAllWithSummaryByMemberId(memberId, filter);
    }

    public NoteGroupSummary retrieve(UUID memberId, UUID noteGroupId) {
        log.info("Retrieving not group for {} with {}",
                kv("memberId", memberId),
                kv("noteGroupId", noteGroupId));

        return noteGroupPort.findByIdAndMemberId(noteGroupId, memberId).
                orElseThrow(NoteGroupNotFoundBusinessException::new);
    }

    @Transactional
    public void delete(UUID memberId, UUID noteGroupId) {
        log.info("Deleting note group for {} with {}",
                kv("memberId", memberId),
                kv("noteGroupId", noteGroupId));

        noteGroupPort.deleteByIdAndMemberId(noteGroupId, memberId);
        automationPort.deleteAllByMemberIdAndRequiredGroupId(memberId, noteGroupId);
    }

    public void addNote(UUID memberId, UUID noteGroupId, UUID noteId) {
        log.info("Adding note to note group for {} with {}, {}",
                kv("memberId", memberId),
                kv("noteGroupId", noteGroupId),
                kv("noteId", noteId));

        noteGroupMembershipService.addNoteToGroup(memberId, noteGroupId, noteId);
    }

    public void removeNote(UUID memberId, UUID noteGroupId, UUID noteId) {
        log.info("Removing note from note group for {} with {}, {}",
                kv("memberId", memberId),
                kv("noteGroupId", noteGroupId),
                kv("noteId", noteId));

        noteGroupMembershipService.removeNoteFromGroup(memberId, noteGroupId, noteId);
    }
}
