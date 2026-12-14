package com.wispnote.backend.adapter.note.jpa.entity;

public interface NoteWeekdayVolumeProjection {

    Integer getDayOfWeek();

    Long getTotal();
}
