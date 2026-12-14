package com.wispnote.backend.adapter.note.rest.response;

import com.wispnote.backend.application.note.model.NoteWeekdayVolume;

import java.time.DayOfWeek;

public record NoteWeekdayVolumeResponse(DayOfWeek dayOfWeek,
                                        long noteCount) {

    public static NoteWeekdayVolumeResponse from(NoteWeekdayVolume weekdayVolume) {
        return new NoteWeekdayVolumeResponse(weekdayVolume.dayOfWeek(), weekdayVolume.noteCount().longValue());
    }
}
