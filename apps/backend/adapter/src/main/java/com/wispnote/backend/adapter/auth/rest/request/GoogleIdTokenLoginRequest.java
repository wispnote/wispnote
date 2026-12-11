package com.wispnote.backend.adapter.auth.rest.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GoogleIdTokenLoginRequest {
    @NotBlank(message = "{validations.googleLogin.idToken.blank}")
    private String idToken;

    private Boolean signInOnly;
}
