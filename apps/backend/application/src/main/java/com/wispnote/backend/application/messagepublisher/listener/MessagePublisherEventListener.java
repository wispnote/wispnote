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
        var message = noteCreatedEvent.message();
        publishIfAllowed(message.memberId(), message.eventType(), () -> messagePublisherPort.publishNoteCreated(message));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(NoteUpdatedEvent noteUpdatedEvent) {
        var message = noteUpdatedEvent.message();
        publishIfAllowed(message.memberId(), message.eventType(), () -> messagePublisherPort.publishNoteUpdated(message));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(NoteDeletedEvent noteDeletedEvent) {
        messagePublisherPort.publishNoteDeleted(noteDeletedEvent.message());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(AutomationCreatedEvent automationCreatedEvent) {
        var message = automationCreatedEvent.message();
        publishIfAllowed(message.memberId(), message.eventType(), () -> messagePublisherPort.publishAutomationCreated(message));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishMessage(AutomationUpdatedEvent automationUpdatedEvent) {
        var message = automationUpdatedEvent.message();
        publishIfAllowed(message.memberId(), message.eventType(), () -> messagePublisherPort.publishAutomationUpdated(message));
    }

    private void publishIfAllowed(UUID memberId, String eventType, Runnable publish) {
        if (!aiProcessingService.isAllowed(memberId)) {
            log.info("AI processing is off, message is not published {} {}", kv("memberId", memberId), kv("eventType", eventType));
            return;
        }

        publish.run();
    }
}
