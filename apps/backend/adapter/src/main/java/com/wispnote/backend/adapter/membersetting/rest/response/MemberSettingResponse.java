package com.wispnote.backend.adapter.membersetting.rest.response;

import com.wispnote.backend.application.membersetting.model.MemberSetting;

public record MemberSettingResponse(boolean semanticSearchEnabled, Boolean aiProcessingEnabled) {

    public static MemberSettingResponse from(MemberSetting memberSetting) {
        return new MemberSettingResponse(memberSetting.semanticSearchEnabled(), memberSetting.aiProcessingEnabled());
    }
}
