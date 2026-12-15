package com.wispnote.backend.adapter.apple;

import com.wispnote.backend.adapter.apple.response.AppleTokenResponse;
import org.springframework.http.MediaType;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.PostExchange;

public interface AppleTokenRestClient {

    @PostExchange(url = "/auth/token", contentType = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    AppleTokenResponse exchange(@RequestBody MultiValueMap<String, String> form);

    @PostExchange(url = "/auth/revoke", contentType = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    void revoke(@RequestBody MultiValueMap<String, String> form);
}
