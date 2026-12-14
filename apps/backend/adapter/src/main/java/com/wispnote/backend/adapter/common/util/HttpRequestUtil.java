package com.wispnote.backend.adapter.common.util;

import com.wispnote.backend.application.common.exception.TimeZoneInvalidValidationException;
import jakarta.servlet.http.HttpServletRequest;

import java.time.ZoneId;
import java.time.ZoneOffset;

public final class HttpRequestUtil {
    private static final String TIME_ZONE_HEADER = "X-Time-Zone";

    private HttpRequestUtil() {
    }

    public static ZoneId getTimeZone(HttpServletRequest request) {
        var timeZone = request.getHeader(TIME_ZONE_HEADER);
        if (timeZone == null || timeZone.isBlank()) {
            return ZoneOffset.UTC;
        }

        if (!ZoneId.getAvailableZoneIds().contains(timeZone.trim())) {
            throw new TimeZoneInvalidValidationException();
        }

        return ZoneId.of(timeZone.trim());
    }
}
