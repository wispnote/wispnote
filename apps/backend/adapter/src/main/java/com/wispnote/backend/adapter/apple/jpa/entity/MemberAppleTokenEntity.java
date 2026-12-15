package com.wispnote.backend.adapter.apple.jpa.entity;

import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "member_apple_token")
public class MemberAppleTokenEntity extends BaseEntity {

    @Column(nullable = false)
    private UUID memberId;

    @Column(nullable = false)
    private String clientId;

    private String refreshToken;
}
