package com.wispnote.backend.application.note.service;

import com.wispnote.backend.application.note.model.NoteVolumeBucket;
import com.wispnote.backend.application.note.model.NoteVolumeChart;
import com.wispnote.backend.application.note.model.NoteWeekdayVolume;
import com.wispnote.backend.application.note.port.NotePort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteVolumeService {

    private static final int DAYS_IN_WEEK = 7;

    private final NotePort notePort;

    public NoteVolumeChart retrieveWeeklyVolume(UUID memberId, ZoneId zone) {
        var today = LocalDate.now(zone);
        var weekStartDate = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        var monthStart = today.withDayOfMonth(1).atStartOfDay(zone).toInstant();

        log.info("Retrieving weekly note volume {} {} {}",
                kv("memberId", memberId),
                kv("weekStartDate", weekStartDate),
                kv("zoneId", zone));

        var current = retrieveCurrentWeek(memberId, zone, weekStartDate, today);
        var average = retrieveWeekdayAverages(memberId, zone, weekStartDate);
        var monthNoteCount = notePort.countSince(memberId, monthStart);

        return new NoteVolumeChart(current, average, monthNoteCount);
    }

    private List<NoteWeekdayVolume> retrieveCurrentWeek(UUID memberId,
                                                        ZoneId zone,
                                                        LocalDate weekStartDate,
                                                        LocalDate today) {
        var weekStart = weekStartDate.atStartOfDay(zone).toInstant();
        var endOfToday = today.plusDays(1).atStartOfDay(zone).toInstant();

        var totals = notePort.countCurrentWeekByWeekday(memberId, zone, weekStart, endOfToday);

        var volumes = new ArrayList<NoteWeekdayVolume>();
        for (var date = weekStartDate; !date.isAfter(today); date = date.plusDays(1)) {
            var noteCount = totals.getOrDefault(date.getDayOfWeek(), 0L);
            volumes.add(NoteWeekdayVolume.count(date.getDayOfWeek(), noteCount));
        }

        return volumes;
    }

    private List<NoteWeekdayVolume> retrieveWeekdayAverages(UUID memberId, ZoneId zone, LocalDate weekStartDate) {
        var weekStart = weekStartDate.atStartOfDay(zone).toInstant();

        var buckets = notePort.countHistoryByWeekday(memberId, zone, weekStart);
        if (buckets.isEmpty()) {
            return List.of();
        }

        var historyStart = buckets.stream()
                .map(NoteVolumeBucket::earliestNote)
                .min(Comparator.naturalOrder())
                .orElseThrow()
                .atZone(zone)
                .toLocalDate();
        var occurrences = countWeekdayOccurrences(historyStart, weekStartDate.minusDays(1));
        var totals = buckets.stream()
                .collect(Collectors.toMap(NoteVolumeBucket::dayOfWeek, NoteVolumeBucket::total));

        return Arrays.stream(DayOfWeek.values())
                .map(dayOfWeek -> NoteWeekdayVolume.average(
                        dayOfWeek,
                        totals.getOrDefault(dayOfWeek, 0L),
                        occurrences.getOrDefault(dayOfWeek, 0L)))
                .toList();
    }

    private Map<DayOfWeek, Long> countWeekdayOccurrences(LocalDate from, LocalDate to) {
        var totalDays = ChronoUnit.DAYS.between(from, to) + 1;
        var fullWeeks = totalDays / DAYS_IN_WEEK;
        var remainder = totalDays % DAYS_IN_WEEK;

        var occurrences = new EnumMap<DayOfWeek, Long>(DayOfWeek.class);
        for (var dayOfWeek : DayOfWeek.values()) {
            occurrences.put(dayOfWeek, fullWeeks);
        }
        for (var offset = 0; offset < remainder; offset++) {
            occurrences.merge(from.plusDays(offset).getDayOfWeek(), 1L, Long::sum);
        }

        return occurrences;
    }
}
