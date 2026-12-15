package com.wispnote.backend.application.auth.port;

import com.wispnote.backend.application.auth.model.MemberAppleToken;

import java.util.List;
import java.util.UUID;

public interface MemberAppleTokenPort {
    void save(UUID memberId, String clientId, String refreshToken);
    List<MemberAppleToken> findAllByMemberId(UUID memberId);
    void deleteAllByMemberId(UUID memberId);
}
