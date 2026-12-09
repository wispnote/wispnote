package com.wispnote.backend.application.membersetting.model;

import java.util.UUID;

public record MemberSetting(UUID id,
                            UUID memberId,
                            boolean semanticSearchEnabled) {

    public static MemberSetting defaults(UUID memberId) {
        return new MemberSetting(null, memberId, false);
    }
}
