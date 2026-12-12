package com.wispnote.backend.adapter.automation.jpa.entity;

import com.wispnote.backend.adapter.automation.converter.AutomationActionTypeConverter;
import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity;
import com.wispnote.backend.application.automation.model.Automation;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "automation")
public class AutomationEntity extends BaseEntity {

    @Column(nullable = false)
    private UUID memberId;

    private String ruleText;

    @Column(nullable = false)
    private Boolean enabled = true;

    private String actionType;

    private String condition;

    private UUID requiredGroupId;

    private String requiredGroupTitle;

    public Automation toModel() {
        return new Automation(getId(),
                memberId,
                ruleText,
                enabled,
                AutomationActionTypeConverter.jpa.toEnum(actionType),
                condition,
                requiredGroupId,
                requiredGroupTitle,
                getCreatedAt(),
                getUpdatedAt());
    }
}
