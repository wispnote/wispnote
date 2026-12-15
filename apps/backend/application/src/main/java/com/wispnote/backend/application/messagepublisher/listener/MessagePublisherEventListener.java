package com.wispnote.backend.application.messagepublisher.listener;

import com.wispnote.backend.application.automation.event.AutomationCreatedEvent;
import com.wispnote.backend.application.automation.event.AutomationUpdatedEvent;
import com.wispnote.backend.application.membersetting.service.AiProcessingService;
import com.wispnote.backend.application.messagepublisher.port.MessagePublisherPort;
import com.wispnote.backend.application.note.event.NoteCreatedEvent;
import com.wispnote.backend.application.note.event.NoteDeletedEvent;
import com.wispnote.backend.application.note.event.NoteUpdatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
public class MessagePublisherEventListener {

    private final MessagePublisherPort messagePublisherPort;
    private final AiProcessingService aiProcessingService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(NoteCreatedEvent noteCreatedEvent) {
        if (isAiProcessingAllowed(noteCreatedEvent.message().memberId(), noteCreatedEvent.message().eventType())) {
            messagePublisherPort.publishNoteCreated(noteCreatedEvent.message());
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(NoteUpdatedEvent noteUpdatedEvent) {
        if (isAiProcessingAllowed(noteUpdatedEvent.message().memberId(), noteUpdatedEvent.message().eventType())) {
            messagePublisherPort.publishNoteUpdated(noteUpdatedEvent.message());
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(NoteDeletedEvent noteDeletedEvent) {
        messagePublisherPort.publishNoteDeleted(noteDeletedEvent.message());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(AutomationCreatedEvent automationCreatedEvent) {
        if (isAiProcessingAllowed(automationCreatedEvent.message().memberId(), automationCreatedEvent.message().eventType())) {
            messagePublisherPort.publishAutomationCreated(automationCreatedEvent.message());
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(AutomationUpdatedEvent automationUpdatedEvent) {
        if (isAiProcessingAllowed(automationUpdatedEvent.message().memberId(), automationUpdatedEvent.message().eventType())) {
            messagePublisherPort.publishAutomationUpdated(automationUpdatedEvent.message());
        }
    }

    private boolean isAiProcessingAllowed(UUID memberId, String eventType) {
        var allowed = aiProcessingService.isAllowed(memberId);

        if (!allowed) {
            log.info("AI processing is off, message is not published {} {}", kv("memberId", memberId), kv("eventType", eventType));
        }

        return allowed;
    }
}
