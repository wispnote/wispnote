package com.wispnote.backend.adapter.membersetting.rest;

import com.wispnote.backend.adapter.auth.model.CustomUserDetails;
import com.wispnote.backend.adapter.membersetting.rest.request.MemberSettingUpdateRequest;
import com.wispnote.backend.adapter.membersetting.rest.response.MemberSettingResponse;
import com.wispnote.backend.application.membersetting.MemberSettingFacade;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/members/me/settings")
public class MemberSettingController {

    private final MemberSettingFacade memberSettingFacade;

    @GetMapping
    public MemberSettingResponse retrieve(@AuthenticationPrincipal CustomUserDetails userDetail) {
        var memberSetting = memberSettingFacade.retrieve(userDetail.getId());
        return MemberSettingResponse.from(memberSetting);
    }

    @PutMapping
    public MemberSettingResponse update(@RequestBody @Valid MemberSettingUpdateRequest request,
                                        @AuthenticationPrincipal CustomUserDetails userDetail) {
        var memberSetting = memberSettingFacade.update(userDetail.getId(), request.toModel());
        return MemberSettingResponse.from(memberSetting);
    }
}
