package com.wispnote.backend.application.membersetting.model;

import java.util.UUID;

public record MemberSetting(UUID id,
                            UUID memberId,
                            boolean semanticSearchEnabled,
                            Boolean aiProcessingEnabled) {

    public static MemberSetting defaults(UUID memberId) {
        return new MemberSetting(null, memberId, false, null);
    }

    public boolean isAiProcessingAllowed() {
        return !Boolean.FALSE.equals(aiProcessingEnabled);
    }
}
