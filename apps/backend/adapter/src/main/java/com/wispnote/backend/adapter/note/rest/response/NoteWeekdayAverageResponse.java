package com.wispnote.backend.adapter.note.rest.response;

import com.wispnote.backend.application.note.model.NoteWeekdayVolume;

import java.math.BigDecimal;
import java.time.DayOfWeek;

public record NoteWeekdayAverageResponse(DayOfWeek dayOfWeek,
                                         BigDecimal noteCount) {

    public static NoteWeekdayAverageResponse from(NoteWeekdayVolume weekdayVolume) {
        return new NoteWeekdayAverageResponse(weekdayVolume.dayOfWeek(), weekdayVolume.noteCount());
    }
}
