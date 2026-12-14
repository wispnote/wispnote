package com.wispnote.backend.application.note.model;

import java.time.DayOfWeek;
import java.time.Instant;

public record NoteVolumeBucket(DayOfWeek dayOfWeek, long total, Instant earliestNote) {
}
