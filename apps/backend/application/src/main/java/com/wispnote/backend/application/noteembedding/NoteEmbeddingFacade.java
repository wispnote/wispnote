package com.wispnote.backend.application.noteembedding;

import com.wispnote.backend.application.embedding.port.EmbeddingPort;
import com.wispnote.backend.application.note.port.NotePort;
import com.wispnote.backend.application.noteembedding.model.NoteEmbedding;
import com.wispnote.backend.application.noteembedding.port.NoteEmbeddingPort;
import com.wispnote.backend.application.noteembedding.service.SemanticSearchService;
import com.wispnote.backend.application.source.model.Source;
import com.wispnote.backend.application.source.port.SourcePort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteEmbeddingFacade {

    private static final int MAX_TEXT_BYTES = 8000;

    private final NoteEmbeddingPort noteEmbeddingPort;
    private final EmbeddingPort embeddingPort;
    private final SemanticSearchService semanticSearchService;
    private final NotePort notePort;
    private final SourcePort sourcePort;

    public void embed(UUID memberId, UUID noteId) {
        embed(memberId, noteId, false);
    }

    public void reembed(UUID memberId, UUID noteId) {
        embed(memberId, noteId, true);
    }

    private void embed(UUID memberId, UUID noteId, boolean replaceCurrent) {
        log.info("Embedding note for {} with {} {}",
                kv("memberId", memberId),
                kv("noteId", noteId),
                kv("replaceCurrent", replaceCurrent));

        if (!semanticSearchService.isEnabled(memberId)) {
            log.info("Semantic search is off, note is not embedded {}", kv("noteId", noteId));
            return;
        }

        var note = notePort.findByIdAndMemberId(noteId, memberId);

        if (note.isEmpty()) {
            log.info("Note is not found, note is not embedded {}", kv("noteId", noteId));
            return;
        }

        var model = embeddingPort.model();
        var current = noteEmbeddingPort.findByNoteId(noteId);

        if (!replaceCurrent && current.isPresent() && current.get().model().equals(model)) {
            log.info("Note is already embedded {} {}", kv("noteId", noteId), kv("model", model));
            return;
        }

        var sourceTitle = sourcePort.findByIdAndMemberId(note.get().sourceId(), memberId)
                .map(Source::title)
                .orElse("");
        var text = Stream.of(sourceTitle, note.get().selectedText(), note.get().userNote())
                .filter(part -> part != null && !part.isBlank())
                .collect(Collectors.joining("\n"));

        if (text.isBlank()) {
            log.info("Note has no text, note is not embedded {}", kv("noteId", noteId));
            return;
        }

        var embedding = embeddingPort.embed(truncateToMaxBytes(text));

        if (current.isPresent()) {
            noteEmbeddingPort.update(new NoteEmbedding(current.get().id(), noteId, memberId, embedding.model(), embedding.vector()));
        } else {
            noteEmbeddingPort.create(new NoteEmbedding(null, noteId, memberId, embedding.model(), embedding.vector()));
        }

        log.info("Note is embedded {} {}", kv("noteId", noteId), kv("model", embedding.model()));
    }

    private String truncateToMaxBytes(String text) {
        var characters = CharBuffer.wrap(text);
        StandardCharsets.UTF_8.newEncoder()
                .onMalformedInput(CodingErrorAction.REPLACE)
                .encode(characters, ByteBuffer.allocate(MAX_TEXT_BYTES), true);

        return text.substring(0, characters.position());
    }
}
