package com.wispnote.backend.adapter.membersetting.jpa.entity;

import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity;
import com.wispnote.backend.application.membersetting.model.MemberSetting;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "member_setting")
public class MemberSettingEntity extends BaseEntity {

    @Column(nullable = false)
    private UUID memberId;

    @Column(nullable = false)
    private boolean semanticSearchEnabled;

    private Boolean aiProcessingEnabled;

    public MemberSetting toModel() {
        return new MemberSetting(getId(),
                memberId,
                semanticSearchEnabled,
                aiProcessingEnabled);
    }
}
