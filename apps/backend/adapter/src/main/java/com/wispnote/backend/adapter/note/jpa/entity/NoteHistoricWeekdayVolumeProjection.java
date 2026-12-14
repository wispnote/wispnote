package com.wispnote.backend.adapter.note.jpa.entity;

import com.wispnote.backend.application.note.model.NoteVolumeBucket;

import java.time.DayOfWeek;
import java.time.Instant;

public interface NoteHistoricWeekdayVolumeProjection extends NoteWeekdayVolumeProjection {

    Instant getEarliestNote();

    default NoteVolumeBucket toModel() {
        return new NoteVolumeBucket(DayOfWeek.of(getDayOfWeek()), getTotal(), getEarliestNote());
    }
}
