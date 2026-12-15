package com.wispnote.backend.application.membersetting.service;

import com.wispnote.backend.application.membersetting.model.MemberSetting;
import com.wispnote.backend.application.membersetting.port.MemberSettingPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AiProcessingService {

    private final MemberSettingPort memberSettingPort;

    public boolean isAllowed(UUID memberId) {
        return memberSettingPort.findByMemberId(memberId)
                .map(MemberSetting::isAiProcessingAllowed)
                .orElse(true);
    }
}
