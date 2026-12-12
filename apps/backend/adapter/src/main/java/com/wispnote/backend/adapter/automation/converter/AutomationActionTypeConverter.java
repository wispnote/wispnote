package com.wispnote.backend.adapter.automation.converter;

import com.wispnote.backend.adapter.common.converter.BaseEnumConverter;
import com.wispnote.backend.application.automation.enums.AutomationActionType;
import lombok.NoArgsConstructor;

import java.util.Map;

import static lombok.AccessLevel.PRIVATE;

@NoArgsConstructor(access = PRIVATE)
public class AutomationActionTypeConverter {
    public static final BaseEnumConverter<AutomationActionType, String> jpa = new BaseEnumConverter<>(Map.of(
            AutomationActionType.ADD_NOTE_TO_GROUP, "ADD_NOTE_TO_GROUP"
    ));
}
