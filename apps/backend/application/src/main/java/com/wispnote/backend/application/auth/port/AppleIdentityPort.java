package com.wispnote.backend.application.auth.port;

import com.wispnote.backend.application.auth.model.AppleIdentity;

public interface AppleIdentityPort {
    AppleIdentity verify(String idToken, String nonce);
}
