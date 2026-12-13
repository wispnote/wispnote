package com.wispnote.backend.adapter.noteembedding.pubsub;

import com.wispnote.backend.adapter.common.event.pubsub.request.PubSubPushRequest;
import com.wispnote.backend.application.messagepublisher.model.NoteChangedMessage;
import com.wispnote.backend.application.noteembedding.NoteEmbeddingFacade;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.json.JsonMapper;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/pubsub")
public class NoteEmbeddingPubSubController {

    private static final String NOTE_CREATED_EVENT_TYPE = "note.created";
    private static final String NOTE_UPDATED_EVENT_TYPE = "note.updated";

    private final NoteEmbeddingFacade noteEmbeddingFacade;
    private final JsonMapper jsonMapper;

    @PostMapping("/note-embeddings")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void receiveNoteChangedMessage(@RequestBody PubSubPushRequest request) {
        var message = jsonMapper.readValue(request.message().decodedData(), NoteChangedMessage.class);

        log.info("Received note message {} {} {} {}",
                kv("eventId", message.eventId()),
                kv("eventType", message.eventType()),
                kv("noteId", message.noteId()),
                kv("deliveryAttempt", request.deliveryAttempt()));

        if (NOTE_CREATED_EVENT_TYPE.equals(message.eventType())) {
            noteEmbeddingFacade.embed(message.memberId(), message.noteId());
        }

        if (NOTE_UPDATED_EVENT_TYPE.equals(message.eventType())) {
            noteEmbeddingFacade.reembed(message.memberId(), message.noteId());
        }
    }
}
