package com.wispnote.backend.application.membersetting.port;

import com.wispnote.backend.application.membersetting.model.MemberSetting;

import java.util.Optional;
import java.util.UUID;

public interface MemberSettingPort {
    Optional<MemberSetting> findByMemberId(UUID memberId);

    MemberSetting create(MemberSetting memberSetting);

    MemberSetting update(MemberSetting memberSetting);
}
