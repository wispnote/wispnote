package com.wispnote.backend.application.auth.port;

public interface AppleTokenPort {
    String exchange(String clientId, String authorizationCode);
    void revoke(String clientId, String refreshToken);
}
