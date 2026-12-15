package com.wispnote.backend.adapter.apple.jpa;

import com.wispnote.backend.adapter.apple.AppleTokenCipher;
import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import com.wispnote.backend.adapter.apple.jpa.entity.MemberAppleTokenEntity;
import com.wispnote.backend.adapter.apple.jpa.repository.MemberAppleTokenRepository;
import com.wispnote.backend.application.auth.model.MemberAppleToken;
import com.wispnote.backend.application.auth.port.MemberAppleTokenPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Component
@RequiredArgsConstructor
public class MemberAppleTokenJpaAdapter implements MemberAppleTokenPort {

    private final MemberAppleTokenRepository memberAppleTokenRepository;
    private final AppleTokenCipher appleTokenCipher;

    @Override
    public void save(UUID memberId, String clientId, String refreshToken) {
        var encrypted = appleTokenCipher.encrypt(refreshToken);
        var entity = memberAppleTokenRepository.findByMemberIdAndClientIdAndDeletedFalse(memberId, clientId)
                .orElseGet(() -> create(memberId, clientId));
        entity.setRefreshToken(encrypted);

        memberAppleTokenRepository.save(entity);
    }

    @Override
    public List<MemberAppleToken> findAllByMemberId(UUID memberId) {
        return memberAppleTokenRepository.findAllByMemberIdAndDeletedFalse(memberId).stream()
                .map(this::toModel)
                .flatMap(Optional::stream)
                .toList();
    }

    @Override
    public void deleteAllByMemberId(UUID memberId) {
        log.info("Deleting Apple refresh tokens by {}", kv("memberId", memberId));
        var entities = memberAppleTokenRepository.findAllByMemberIdAndDeletedFalse(memberId);
        entities.forEach(entity -> {
            entity.setRefreshToken(null);
            entity.setDeleted(true);
        });

        memberAppleTokenRepository.saveAll(entities);
    }

    private MemberAppleTokenEntity create(UUID memberId, String clientId) {
        var entity = new MemberAppleTokenEntity();
        entity.setMemberId(memberId);
        entity.setClientId(clientId);
        return entity;
    }

    private Optional<MemberAppleToken> toModel(MemberAppleTokenEntity entity) {
        try {
            return Optional.of(new MemberAppleToken(entity.getId(), entity.getMemberId(), entity.getClientId(),
                    appleTokenCipher.decrypt(entity.getRefreshToken())));
        } catch (AppleClientException e) {
            log.warn("Apple refresh token is skipped, it could not be read {}", kv("id", entity.getId()), e);
            return Optional.empty();
        }
    }
}
