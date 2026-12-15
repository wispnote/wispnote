package com.wispnote.backend.application.auth.model;

import java.util.UUID;

public record MemberAppleToken(UUID id, UUID memberId, String clientId, String refreshToken) {
}
