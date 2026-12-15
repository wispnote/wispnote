package com.wispnote.backend.adapter.apple.jpa.repository;

import com.wispnote.backend.adapter.apple.jpa.entity.MemberAppleTokenEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MemberAppleTokenRepository extends JpaRepository<MemberAppleTokenEntity, UUID> {
    Optional<MemberAppleTokenEntity> findByMemberIdAndClientIdAndDeletedFalse(UUID memberId, String clientId);
    List<MemberAppleTokenEntity> findAllByMemberIdAndDeletedFalse(UUID memberId);
}
