import { useState } from 'react';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import Text from 'components/core/Text';
import { PlusIcon } from 'components/Icons';

import { useGetAutomations } from 'api/automations';

import {
  NOTE_GROUP_RULE_LABEL,
  NOTE_GROUP_RULES_FIRST_PAGE,
  NOTE_GROUP_RULES_PAGE_SIZE,
} from '../NoteGroups.constants';
import { findNoteGroupRule } from '../NoteGroups.helpers';
import { TNoteGroupRuleProps } from '../NoteGroups.types';
import NoteGroupRuleEditor from './NoteGroupRuleEditor';

function NoteGroupRule({ noteGroupId }: TNoteGroupRuleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { data, isPending } = useGetAutomations({
    options: {
      page: NOTE_GROUP_RULES_FIRST_PAGE,
      size: NOTE_GROUP_RULES_PAGE_SIZE,
      requiredGroupId: noteGroupId,
    },
  });

  const rule = findNoteGroupRule(data?.content);

  function startEditing() {
    setIsEditing(true);
  }

  function stopEditing() {
    setIsEditing(false);
  }

  if (isPending) {
    return null;
  }

  return (
    <Box gap="xs">
      {(isEditing || rule) && (
        <Text variant="label" color="textTertiary">
          {NOTE_GROUP_RULE_LABEL}
        </Text>
      )}
      {isEditing && (
        <NoteGroupRuleEditor noteGroupId={noteGroupId} rule={rule} onClose={stopEditing} />
      )}
      {!isEditing && rule && (
        <Box flexDirection="row" alignItems="center" gap="sm">
          <Box flex={1} minWidth={0}>
            <Text variant="body" color={rule.enabled ? 'textPrimary' : 'textTertiary'}>
              {rule.condition}
            </Text>
          </Box>
          <Button label="Edit" variant="ghost" size="small" onPress={startEditing} />
        </Box>
      )}
      {!isEditing && !rule && (
        <Box alignItems="flex-start">
          <Button
            label="Add automation"
            variant="ghost"
            size="small"
            leftIcon={PlusIcon}
            onPress={startEditing}
          />
        </Box>
      )}
    </Box>
  );
}

export default NoteGroupRule;
