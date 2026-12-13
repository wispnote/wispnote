import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import FormInput from 'components/core/FormInput';
import Text from 'components/core/Text';

import { useCreateAutomation, useDeleteAutomation, useUpdateAutomation } from 'api/automations';
import AutomationActionType from 'shared/enums/AutomationActionType';

import { NOTE_GROUP_RULE_PLACEHOLDER, groupRuleSchema } from '../NoteGroups.constants';
import { TNoteGroupRuleEditorProps, TNoteGroupRuleFormValues } from '../NoteGroups.types';

function NoteGroupRuleEditor({ noteGroupId, rule, onClose }: TNoteGroupRuleEditorProps) {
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

  const isPending = isCreating || isUpdating || isDeleting;
  const error = createError ?? updateError;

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
        requiredGroupId: noteGroupId,
      });
      return;
    }

    if (!nextCondition) {
      deleteAutomation({ automationId: rule.id });
      return;
    }

    updateAutomation({ automationId: rule.id, condition: nextCondition });
  });

  return (
    <form onSubmit={submit}>
      <Box gap="s">
        <FormInput<TNoteGroupRuleFormValues>
          control={control}
          name="condition"
          placeholder={NOTE_GROUP_RULE_PLACEHOLDER}
          autoFocus
          multiline
          disabled={isPending}
          onPressEnter={submit}
          onPressEscape={onClose}
        />
        <Box flexDirection="row" alignItems="center" gap="s">
          <Button
            label="Save"
            variant="primary"
            size="small"
            htmlType="submit"
            loading={isPending}
          />
          <Button
            label="Cancel"
            variant="secondary"
            size="small"
            disabled={isPending}
            onPress={onClose}
          />
        </Box>
        {error && (
          <Text variant="caption" color="statusErrorPrimary">
            {error.errorMessage}
          </Text>
        )}
      </Box>
    </form>
  );
}

export default NoteGroupRuleEditor;
