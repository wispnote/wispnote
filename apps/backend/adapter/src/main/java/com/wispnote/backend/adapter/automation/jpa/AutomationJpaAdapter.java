package com.wispnote.backend.adapter.automation.jpa;

import com.wispnote.backend.adapter.automation.converter.AutomationActionTypeConverter;
import com.wispnote.backend.adapter.automation.jpa.entity.AutomationEntity;
import com.wispnote.backend.adapter.automation.jpa.repository.AutomationRepository;
import com.wispnote.backend.adapter.common.exception.EntityNotFoundException;
import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity_;
import com.wispnote.backend.adapter.common.util.PaginationUtil;
import com.wispnote.backend.application.automation.model.Automation;
import com.wispnote.backend.application.automation.model.AutomationFilter;
import com.wispnote.backend.application.automation.port.AutomationPort;
import com.wispnote.backend.application.common.model.Paginated;
import com.wispnote.backend.application.common.model.PaginationInfo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.wispnote.backend.adapter.automation.jpa.specification.AutomationSpecification.belongsToMember;
import static com.wispnote.backend.adapter.automation.jpa.specification.AutomationSpecification.enabled;
import static com.wispnote.backend.adapter.automation.jpa.specification.AutomationSpecification.requiresGroup;
import static com.wispnote.backend.adapter.common.jpa.specification.CommonSpecification.isNotDeleted;

@Component
@RequiredArgsConstructor
public class AutomationJpaAdapter implements AutomationPort {

    private final AutomationRepository automationRepository;

    @Override
    public Automation create(Automation automation) {
        var entity = new AutomationEntity();
        entity.setMemberId(automation.memberId());
        entity.setRuleText(automation.ruleText());
        entity.setEnabled(automation.enabled());
        entity.setActionType(AutomationActionTypeConverter.jpa.fromEnum(automation.actionType()));
        entity.setCondition(automation.condition());
        entity.setRequiredGroupId(automation.requiredGroupId());
        entity.setRequiredGroupTitle(automation.requiredGroupTitle());

        return automationRepository.save(entity).toModel();
    }

    @Override
    public Optional<Automation> findByIdAndMemberId(UUID id, UUID memberId) {
        return automationRepository.findByIdAndMemberIdAndDeletedFalse(id, memberId)
                .map(AutomationEntity::toModel);
    }

    @Override
    public Paginated<Automation> findAllByMemberId(UUID memberId, AutomationFilter filter, PaginationInfo paginationInfo) {
        var specification = belongsToMember(memberId)
                .and(enabled(filter.enabled()))
                .and(requiresGroup(filter.requiredGroupId()))
                .and(isNotDeleted());

        var page = automationRepository.findAll(
                specification,
                PaginationUtil.fromPaginationInfo(paginationInfo));

        return PaginationUtil.fromPage(page.map(AutomationEntity::toModel));
    }

    @Override
    public List<Automation> findAllByMemberId(UUID memberId, AutomationFilter filter) {
        var specification = belongsToMember(memberId)
                .and(enabled(filter.enabled()))
                .and(requiresGroup(filter.requiredGroupId()))
                .and(isNotDeleted());
        return automationRepository.findAll(specification, Sort.by(BaseEntity_.CREATED_AT)).stream()
                .map(AutomationEntity::toModel)
                .toList();
    }

    @Override
    public long countEnabledByMemberId(UUID memberId) {
        return automationRepository.countByMemberIdAndEnabledTrueAndDeletedFalse(memberId);
    }

    @Override
    public boolean existsByMemberId(UUID memberId) {
        return automationRepository.existsByMemberIdAndDeletedFalse(memberId);
    }

    @Override
    public Automation update(Automation automation) {
        var entity = automationRepository.findByIdAndMemberIdAndDeletedFalse(automation.id(), automation.memberId())
                .orElseThrow(EntityNotFoundException::new);
        entity.setRuleText(automation.ruleText());
        entity.setEnabled(automation.enabled());
        entity.setActionType(AutomationActionTypeConverter.jpa.fromEnum(automation.actionType()));
        entity.setCondition(automation.condition());
        entity.setRequiredGroupId(automation.requiredGroupId());
        entity.setRequiredGroupTitle(automation.requiredGroupTitle());

        return automationRepository.save(entity).toModel();
    }

    @Override
    public void deleteByIdAndMemberId(UUID id, UUID memberId) {
        var entity = automationRepository.findByIdAndMemberIdAndDeletedFalse(id, memberId)
                .orElseThrow(EntityNotFoundException::new);
        entity.setDeleted(true);
        automationRepository.save(entity);
    }

    @Override
    public void deleteAllByMemberIdAndRequiredGroupId(UUID memberId, UUID requiredGroupId) {
        var entities = automationRepository.findAllByMemberIdAndRequiredGroupIdAndDeletedFalse(memberId, requiredGroupId);
        entities.forEach(entity -> entity.setDeleted(true));
        automationRepository.saveAll(entities);
    }
}
