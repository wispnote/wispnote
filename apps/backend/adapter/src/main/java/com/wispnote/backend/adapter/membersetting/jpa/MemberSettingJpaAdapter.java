package com.wispnote.backend.adapter.membersetting.jpa;

import com.wispnote.backend.adapter.common.exception.EntityNotFoundException;
import com.wispnote.backend.adapter.membersetting.jpa.entity.MemberSettingEntity;
import com.wispnote.backend.adapter.membersetting.jpa.repository.MemberSettingRepository;
import com.wispnote.backend.application.membersetting.model.MemberSetting;
import com.wispnote.backend.application.membersetting.port.MemberSettingPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MemberSettingJpaAdapter implements MemberSettingPort {

    private final MemberSettingRepository memberSettingRepository;

    @Override
    public Optional<MemberSetting> findByMemberId(UUID memberId) {
        return memberSettingRepository.findByMemberIdAndDeletedFalse(memberId)
                .map(MemberSettingEntity::toModel);
    }

    @Override
    public MemberSetting create(MemberSetting memberSetting) {
        var entity = new MemberSettingEntity();
        entity.setMemberId(memberSetting.memberId());
        entity.setSemanticSearchEnabled(memberSetting.semanticSearchEnabled());
        entity.setAiProcessingEnabled(memberSetting.aiProcessingEnabled());

        return memberSettingRepository.save(entity).toModel();
    }

    @Override
    public MemberSetting update(MemberSetting memberSetting) {
        var entity = memberSettingRepository.findByMemberIdAndDeletedFalse(memberSetting.memberId())
                .orElseThrow(EntityNotFoundException::new);
        entity.setSemanticSearchEnabled(memberSetting.semanticSearchEnabled());
        entity.setAiProcessingEnabled(memberSetting.aiProcessingEnabled());

        return memberSettingRepository.save(entity).toModel();
    }
}
