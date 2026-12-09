package com.wispnote.backend.adapter.membersetting.jpa.repository;

import com.wispnote.backend.adapter.membersetting.jpa.entity.MemberSettingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MemberSettingRepository extends JpaRepository<MemberSettingEntity, UUID> {
    Optional<MemberSettingEntity> findByMemberIdAndDeletedFalse(UUID memberId);
}
