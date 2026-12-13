import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import FormInput from 'components/core/FormInput';
import Text from 'components/core/Text';

import { useCreateAutomation, useDeleteAutomation, useUpdateAutomation } from 'api/automations';
import AutomationActionType from 'shared/enums/AutomationActionType';

import {
  NOTE_GROUP_RULE_INPUT_ROWS,
  NOTE_GROUP_RULE_LABEL,
  NOTE_GROUP_RULE_PLACEHOLDER,
  groupRuleSchema,
} from '../NoteGroups.constants';
import { formatNoteGroupRuleHint } from '../NoteGroups.helpers';
import { TNoteGroupRuleEditorProps, TNoteGroupRuleFormValues } from '../NoteGroups.types';

function NoteGroupRuleEditor({ noteGroup, rule, onClose }: TNoteGroupRuleEditorProps) {
  const { control, handleSubmit } = useForm<TNoteGroupRuleFormValues>({
    resolver: yupResolver(groupRuleSchema),
    defaultValues: { condition: rule?.condition ?? '' },
  });

  const {
    createAutomation,
    isPending: isCreating,
    error: createError,
  } = useCreateAutomation({ onSuccess: onClose });
  const {
    updateAutomation,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateAutomation({ onSuccess: onClose });
  const { deleteAutomation, isPending: isDeleting } = useDeleteAutomation({ onSuccess: onClose });

  const isSaving = isCreating || isUpdating;
  const isPending = isSaving || isDeleting;
  const error = createError ?? updateError;

  function handleRemove() {
    if (rule) {
      deleteAutomation({ automationId: rule.id });
    }
  }

  const submit = handleSubmit(({ condition }) => {
    const nextCondition = condition?.trim() ?? '';

    if (nextCondition === (rule?.condition ?? '')) {
      onClose();
      return;
    }

    if (!rule) {
      createAutomation({
        actionType: AutomationActionType.ADD_NOTE_TO_GROUP,
        condition: nextCondition,
        requiredGroupId: noteGroup.id,
      });
      return;
    }

    if (!nextCondition) {
      handleRemove();
      return;
    }

    updateAutomation({ automationId: rule.id, condition: nextCondition });
  });

  return (
    <form onSubmit={submit}>
      <Box gap="l">
        <Box gap="xs">
          <Text variant="subtitle">{NOTE_GROUP_RULE_LABEL}</Text>
          <Text variant="caption" color="textTertiary">
            {formatNoteGroupRuleHint(noteGroup.title)}
          </Text>
        </Box>
        <FormInput<TNoteGroupRuleFormValues>
          control={control}
          name="condition"
          placeholder={NOTE_GROUP_RULE_PLACEHOLDER}
          autoFocus
          multiline
          minRows={NOTE_GROUP_RULE_INPUT_ROWS}
          maxRows={NOTE_GROUP_RULE_INPUT_ROWS}
          disabled={isPending}
          onPressEnter={submit}
          onPressEscape={onClose}
        />
        {error && (
          <Text variant="caption" color="statusErrorPrimary">
            {error.errorMessage}
          </Text>
        )}
        <Box flexDirection="row" alignItems="center" gap="s">
          <Box flex={1} alignItems="flex-start">
            {rule && (
              <Button
                label="Remove"
                variant="textError"
                loading={isDeleting}
                disabled={isSaving}
                onPress={handleRemove}
              />
            )}
          </Box>
          <Button label="Cancel" variant="secondary" disabled={isPending} onPress={onClose} />
          <Button
            label="Save"
            variant="primary"
            htmlType="submit"
            loading={isSaving}
            disabled={isDeleting}
          />
        </Box>
      </Box>
    </form>
  );
}

export default NoteGroupRuleEditor;
