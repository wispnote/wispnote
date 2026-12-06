package com.wispnote.backend.application.noteembedding.model;

import java.util.List;
import java.util.UUID;

public record NoteEmbedding(UUID id,
                            UUID noteId,
                            UUID memberId,
                            String model,
                            List<Float> vector) {
}
