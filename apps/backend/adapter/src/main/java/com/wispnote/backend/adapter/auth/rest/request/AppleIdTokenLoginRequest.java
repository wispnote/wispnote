package com.wispnote.backend.adapter.auth.rest.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppleIdTokenLoginRequest {
    @NotBlank(message = "{validations.appleLogin.idToken.blank}")
    private String idToken;

    @NotBlank(message = "{validations.appleLogin.nonce.blank}")
    private String nonce;

    private String authorizationCode;
}
