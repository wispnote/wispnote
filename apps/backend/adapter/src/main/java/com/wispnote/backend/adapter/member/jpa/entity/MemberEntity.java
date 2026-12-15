package com.wispnote.backend.adapter.member.jpa.entity;

import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity;
import com.wispnote.backend.adapter.member.converter.MemberAccessStatusConverter;
import com.wispnote.backend.application.member.model.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "member")
public class MemberEntity extends BaseEntity {

    @Column(nullable = false)
    private String email;

    private String passwordHash;

    private Instant emailVerifiedAt;

    private String googleId;

    private String appleId;

    @Column(nullable = false)
    private String accessStatus;

    public Member toModel() {
        return new Member(
                getId(),
                email,
                passwordHash,
                emailVerifiedAt,
                googleId,
                appleId,
                MemberAccessStatusConverter.jpa.toEnum(accessStatus));
    }
}
