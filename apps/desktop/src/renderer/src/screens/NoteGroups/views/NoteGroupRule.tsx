import { useState } from 'react';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import Modal from 'components/core/Modal';
import SwitchButton from 'components/core/SwitchButton';
import Text from 'components/core/Text';
import { ZapIcon } from 'components/Icons';

import { useGetAutomations, useToggleAutomation } from 'api/automations';

import {
  NOTE_GROUP_RULE_EMPTY_LABEL,
  NOTE_GROUP_RULE_ICON_SIZE,
  NOTE_GROUP_RULE_LINE_MIN_HEIGHT,
  NOTE_GROUP_RULE_SWITCH_NAME,
  NOTE_GROUP_RULES_FIRST_PAGE,
  NOTE_GROUP_RULES_PAGE_SIZE,
} from '../NoteGroups.constants';
import { findNoteGroupRule, formatNoteGroupRuleLine } from '../NoteGroups.helpers';
import { RuleTextButton } from '../NoteGroups.styles';
import { TNoteGroupRuleProps } from '../NoteGroups.types';
import NoteGroupRuleEditor from './NoteGroupRuleEditor';

function NoteGroupRule({ noteGroup }: TNoteGroupRuleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { data, isPending } = useGetAutomations({
    options: {
      page: NOTE_GROUP_RULES_FIRST_PAGE,
      size: NOTE_GROUP_RULES_PAGE_SIZE,
      requiredGroupId: noteGroup.id,
    },
  });
  const { toggleAutomation, isPending: isToggling } = useToggleAutomation();

  const rule = findNoteGroupRule(data?.content);

  function startEditing() {
    setIsEditing(true);
  }

  function stopEditing() {
    setIsEditing(false);
  }

  function handleToggle(enabled: boolean) {
    if (rule) {
      toggleAutomation({ automationId: rule.id, enabled });
    }
  }

  if (isPending) {
    return null;
  }

  return (
    <>
      <Box
        flexDirection="row"
        alignItems="center"
        gap="s"
        minHeight={NOTE_GROUP_RULE_LINE_MIN_HEIGHT}
        pl="sm"
        pr="s"
        py="s"
        border="1px solid"
        borderColor="borderDivider"
        borderRadius={8}>
        <Box flexShrink={0}>
          <ZapIcon
            width={NOTE_GROUP_RULE_ICON_SIZE}
            height={NOTE_GROUP_RULE_ICON_SIZE}
            iconColor="textTertiary"
          />
        </Box>
        {rule && (
          <>
            <RuleTextButton type="button" onClick={startEditing}>
              <Text
                as="span"
                variant="body"
                color={rule.enabled ? 'textPrimary' : 'textTertiary'}
                numberOfLines={1}>
                {formatNoteGroupRuleLine(rule)}
              </Text>
            </RuleTextButton>
            <SwitchButton
              name={NOTE_GROUP_RULE_SWITCH_NAME}
              value={rule.enabled}
              onChange={handleToggle}
              size="small"
              disabled={isToggling}
            />
          </>
        )}
        {!rule && (
          <>
            <Box flex={1} minWidth={0}>
              <Text variant="body" color="textTertiary">
                {NOTE_GROUP_RULE_EMPTY_LABEL}
              </Text>
            </Box>
            <Button label="Set up" variant="text" size="small" onPress={startEditing} />
          </>
        )}
      </Box>
      <Modal open={isEditing} onClose={stopEditing}>
        <NoteGroupRuleEditor noteGroup={noteGroup} rule={rule} onClose={stopEditing} />
      </Modal>
    </>
  );
}

export default NoteGroupRule;
