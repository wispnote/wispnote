package com.wispnote.backend.adapter.note.rest.response;

import com.wispnote.backend.application.note.model.NoteVolumeChart;

import java.util.List;

public record NoteVolumeResponse(List<NoteWeekdayVolumeResponse> current,
                                 List<NoteWeekdayAverageResponse> average,
                                 long monthNoteCount) {

    public static NoteVolumeResponse from(NoteVolumeChart chart) {
        return new NoteVolumeResponse(
                chart.current().stream().map(NoteWeekdayVolumeResponse::from).toList(),
                chart.average().stream().map(NoteWeekdayAverageResponse::from).toList(),
                chart.monthNoteCount());
    }
}
