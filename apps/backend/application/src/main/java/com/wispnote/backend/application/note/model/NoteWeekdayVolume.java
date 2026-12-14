package com.wispnote.backend.application.note.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;

public record NoteWeekdayVolume(DayOfWeek dayOfWeek, BigDecimal noteCount) {

    private static final int AVERAGE_SCALE = 1;

    public static NoteWeekdayVolume count(DayOfWeek dayOfWeek, long noteCount) {
        return new NoteWeekdayVolume(dayOfWeek, BigDecimal.valueOf(noteCount));
    }

    public static NoteWeekdayVolume average(DayOfWeek dayOfWeek, long total, long occurrences) {
        if (occurrences == 0) {
            return new NoteWeekdayVolume(dayOfWeek, BigDecimal.ZERO.setScale(AVERAGE_SCALE, RoundingMode.HALF_UP));
        }

        var average = BigDecimal.valueOf(total)
                .divide(BigDecimal.valueOf(occurrences), AVERAGE_SCALE, RoundingMode.HALF_UP);
        return new NoteWeekdayVolume(dayOfWeek, average);
    }
}
