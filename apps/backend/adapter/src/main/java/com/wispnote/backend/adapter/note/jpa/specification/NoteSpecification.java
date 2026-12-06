package com.wispnote.backend.adapter.note.jpa.specification;

import com.wispnote.backend.adapter.common.jpa.entity.BaseEntity_;
import com.wispnote.backend.adapter.common.jpa.util.SpecificationUtil;
import com.wispnote.backend.adapter.note.jpa.entity.NoteEntity;
import com.wispnote.backend.adapter.note.jpa.entity.NoteEntity_;
import com.wispnote.backend.adapter.notegroup.jpa.entity.NoteGroupEntity;
import com.wispnote.backend.adapter.notegroup.jpa.entity.NoteGroupEntity_;
import com.wispnote.backend.adapter.notegroup.jpa.entity.NoteGroupNoteEntity;
import com.wispnote.backend.adapter.notegroup.jpa.entity.NoteGroupNoteEntity_;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.apache.commons.lang3.StringUtils;
import org.springframework.data.jpa.domain.Specification;

import java.util.Arrays;
import java.util.UUID;

public class NoteSpecification {

    private static final int MAX_SEARCH_TERMS = 10;

    public static Specification<NoteEntity> belongsToMember(UUID memberId) {
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(
                root.get(NoteEntity_.MEMBER_ID), memberId);
    }

    public static Specification<NoteEntity> sourceId(UUID sourceId) {
        return (root, query, criteriaBuilder) -> SpecificationUtil.equal(
                criteriaBuilder, root.get(NoteEntity_.SOURCE_ID), sourceId);
    }

    public static Specification<NoteEntity> kind(String kind) {
        return (root, query, criteriaBuilder) -> SpecificationUtil.equal(
                criteriaBuilder, root.get(NoteEntity_.KIND), kind);
    }

    public static Specification<NoteEntity> matchesSearch(String search) {
        return (root, query, criteriaBuilder) -> {
            if (StringUtils.isBlank(search)) {
                return criteriaBuilder.conjunction();
            }

            var termPredicates = Arrays.stream(search.trim().split("\\s+"))
                    .limit(MAX_SEARCH_TERMS)
                    .map(term -> selectedTextOrUserNoteLike(root, criteriaBuilder, term))
                    .toArray(Predicate[]::new);

            return criteriaBuilder.and(termPredicates);
        };
    }

    private static Predicate selectedTextOrUserNoteLike(
            Root<NoteEntity> root, CriteriaBuilder criteriaBuilder, String term) {
        return criteriaBuilder.or(
                SpecificationUtil.likeIgnoringAccents(criteriaBuilder, root.get(NoteEntity_.SELECTED_TEXT), term),
                SpecificationUtil.likeIgnoringAccents(criteriaBuilder, root.get(NoteEntity_.USER_NOTE), term));
    }

    public static Specification<NoteEntity> belongsToNoteGroup(UUID memberId, UUID noteGroupId) {
        return (root, query, criteriaBuilder) -> {
            if (noteGroupId == null) {
                return criteriaBuilder.conjunction();
            }

            var subquery = query.subquery(UUID.class);
            var membership = subquery.from(NoteGroupNoteEntity.class);
            var noteGroup = subquery.from(NoteGroupEntity.class);

            subquery.select(membership.get(BaseEntity_.ID))
                    .where(
                            criteriaBuilder.equal(membership.get(NoteGroupNoteEntity_.NOTE_ID),
                                    root.get(BaseEntity_.ID)),
                            criteriaBuilder.equal(membership.get(NoteGroupNoteEntity_.NOTE_GROUP_ID),
                                    noteGroup.get(BaseEntity_.ID)),
                            criteriaBuilder.equal(noteGroup.get(BaseEntity_.ID), noteGroupId),
                            criteriaBuilder.equal(noteGroup.get(NoteGroupEntity_.MEMBER_ID), memberId),
                            criteriaBuilder.isFalse(noteGroup.get(BaseEntity_.DELETED)),
                            criteriaBuilder.isFalse(membership.get(BaseEntity_.DELETED)));

            return criteriaBuilder.exists(subquery);
        };
    }
}
