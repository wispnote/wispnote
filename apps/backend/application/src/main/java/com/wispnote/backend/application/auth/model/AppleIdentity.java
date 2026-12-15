package com.wispnote.backend.application.auth.model;

public record AppleIdentity(String subject, String email, boolean emailVerified, String clientId) {
}
