package com.wispnote.backend.adapter.auth.rest;

import com.wispnote.backend.application.auth.AppleLoginFacade;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1")
public class AppleCallbackController {

    private final AppleLoginFacade appleLoginFacade;

    @PostMapping(value = "/login/apple/callback", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public void relayToDesktop(@RequestParam(required = false) String state,
                               @RequestParam(name = "id_token", required = false) String idToken,
                               @RequestParam(name = "code", required = false) String authorizationCode,
                               HttpServletResponse response) {
        response.setStatus(HttpStatus.SEE_OTHER.value());
        response.setHeader(HttpHeaders.LOCATION, appleLoginFacade.resolveDesktopRedirect(state, idToken, authorizationCode));
    }
}
