package com.wispnote.backend.adapter.apple;

import com.wispnote.backend.adapter.apple.config.AppleProperties;
import com.wispnote.backend.adapter.apple.exception.AppleClientException;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;

@Component
@RequiredArgsConstructor
public class AppleTokenCipher {

    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int KEY_LENGTH = 32;
    private static final int IV_LENGTH = 12;
    private static final int TAG_LENGTH_BITS = 128;

    private final AppleProperties appleProperties;
    private final SecureRandom secureRandom = new SecureRandom();

    public String encrypt(String value) {
        try {
            var iv = new byte[IV_LENGTH];
            secureRandom.nextBytes(iv);

            var cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, readKey(), new GCMParameterSpec(TAG_LENGTH_BITS, iv));
            var encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));

            var payload = ByteBuffer.allocate(iv.length + encrypted.length).put(iv).put(encrypted).array();
            return Base64.getEncoder().encodeToString(payload);
        } catch (GeneralSecurityException | IllegalArgumentException e) {
            throw new AppleClientException("Apple refresh token could not be encrypted", e);
        }
    }

    public String decrypt(String value) {
        try {
            var payload = Base64.getDecoder().decode(value);

            var cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, readKey(), new GCMParameterSpec(TAG_LENGTH_BITS, payload, 0, IV_LENGTH));
            var decrypted = cipher.doFinal(payload, IV_LENGTH, payload.length - IV_LENGTH);

            return new String(decrypted, StandardCharsets.UTF_8);
        } catch (GeneralSecurityException | IllegalArgumentException e) {
            throw new AppleClientException("Apple refresh token could not be decrypted", e);
        }
    }

    private SecretKeySpec readKey() {
        if (StringUtils.isBlank(appleProperties.getTokenEncryptionKey())) {
            throw new AppleClientException("Apple token encryption key is not configured");
        }

        var key = Base64.getDecoder().decode(appleProperties.getTokenEncryptionKey().trim());

        if (key.length != KEY_LENGTH) {
            throw new AppleClientException("Apple token encryption key must be 32 bytes");
        }

        return new SecretKeySpec(key, "AES");
    }
}
