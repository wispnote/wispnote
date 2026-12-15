package com.wispnote.backend.application.noteembedding.service;

import com.wispnote.backend.application.common.exception.ClientException;
import com.wispnote.backend.application.embedding.model.Embedding;
import com.wispnote.backend.application.embedding.port.EmbeddingPort;
import com.wispnote.backend.application.feature.enums.FeatureType;
import com.wispnote.backend.application.feature.port.FeaturePort;
import com.wispnote.backend.application.membersetting.model.MemberSetting;
import com.wispnote.backend.application.membersetting.port.MemberSettingPort;
import com.wispnote.backend.application.note.enums.NoteSearchMode;
import com.wispnote.backend.application.note.model.NoteFilter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class SemanticSearchService {

    private final EmbeddingPort embeddingPort;
    private final FeaturePort featurePort;
    private final MemberSettingPort memberSettingPort;

    public boolean isEnabled(UUID memberId) {
        var semanticSearchAvailable = featurePort.isEnabled(FeatureType.SEMANTIC_SEARCH, memberId);
        var semanticSearchEnabled = memberSettingPort.findByMemberId(memberId)
                .filter(MemberSetting::isAiProcessingAllowed)
                .map(MemberSetting::semanticSearchEnabled)
                .orElse(false);

        log.info("Semantic search state for {} {} {}",
                kv("memberId", memberId),
                kv("semanticSearchAvailable", semanticSearchAvailable),
                kv("semanticSearchEnabled", semanticSearchEnabled));

        return semanticSearchAvailable && semanticSearchEnabled;
    }

    public Optional<Embedding> embedSearch(UUID memberId, NoteFilter filter) {
        if (filter.searchMode() != NoteSearchMode.SEMANTIC || filter.search() == null || filter.search().isBlank()) {
            return Optional.empty();
        }

        if (!isEnabled(memberId)) {
            log.info("Semantic search is off, notes are searched by keyword {}", kv("memberId", memberId));
            return Optional.empty();
        }

        try {
            var embedding = embeddingPort.embedSearch(filter.search());
            log.info("Notes are searched by meaning {} {}", kv("memberId", memberId), kv("model", embedding.model()));

            return Optional.of(embedding);
        } catch (ClientException e) {
            log.warn("Search text could not be embedded, notes are searched by keyword {}",
                    kv("memberId", memberId), e);

            return Optional.empty();
        }
    }
}
