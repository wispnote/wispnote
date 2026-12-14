package com.wispnote.backend.application.note.model;

import java.util.List;

public record NoteVolumeChart(List<NoteWeekdayVolume> current,
                              List<NoteWeekdayVolume> average,
                              long monthNoteCount) {
}
