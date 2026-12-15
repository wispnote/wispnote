package com.wispnote.backend.adapter.apple.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record AppleTokenResponse(@JsonProperty("refresh_token") String refreshToken) {
}
