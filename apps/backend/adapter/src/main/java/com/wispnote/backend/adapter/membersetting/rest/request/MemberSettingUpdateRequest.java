package com.wispnote.backend.adapter.membersetting.rest.request;

import com.wispnote.backend.application.membersetting.model.MemberSettingUpdate;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MemberSettingUpdateRequest {

    @NotNull(message = "{validations.memberSetting.semanticSearchEnabled.empty}")
    private Boolean semanticSearchEnabled;

    private Boolean aiProcessingEnabled;

    public MemberSettingUpdate toModel() {
        return new MemberSettingUpdate(semanticSearchEnabled, aiProcessingEnabled);
    }
}
