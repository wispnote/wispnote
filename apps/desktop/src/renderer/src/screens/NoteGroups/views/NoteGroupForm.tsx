import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import Card from 'components/core/Card';
import FormInput from 'components/core/FormInput';
import Text from 'components/core/Text';

import { useCreateAutomation } from 'api/automations';
import { useCreateNoteGroup, useGetNoteGroups } from 'api/noteGroups';
import AutomationActionType from 'shared/enums/AutomationActionType';
import { TNoteGroup } from 'shared/types/noteGroup.types';

import {
  NOTE_GROUP_DEFAULT_VALUES,
  NOTE_GROUP_RULE_LABEL,
  NOTE_GROUP_RULE_PLACEHOLDER,
  groupSchema,
} from '../NoteGroups.constants';
import {
  formatDuplicateTitleMessage,
  getCreateNoteGroupErrorMessage,
  isDuplicateNoteGroupTitle,
} from '../NoteGroups.helpers';
import { TNoteGroupFormProps, TNoteGroupFormValues } from '../NoteGroups.types';

function NoteGroupForm({ onClose }: TNoteGroupFormProps) {
  const { control, handleSubmit, setError, getValues } = useForm<TNoteGroupFormValues>({
    resolver: yupResolver(groupSchema),
    defaultValues: NOTE_GROUP_DEFAULT_VALUES,
  });
  const { data: groups = [] } = useGetNoteGroups({ options: {} });
  const { createAutomation } = useCreateAutomation();

  function handleGroupCreated(group?: TNoteGroup) {
    const condition = getValues('condition')?.trim();

    if (group && condition) {
      createAutomation({
        actionType: AutomationActionType.ADD_NOTE_TO_GROUP,
        condition,
        requiredGroupId: group.id,
      });
    }

    onClose();
  }

  const { createNoteGroup, isPending, error } = useCreateNoteGroup({
    onSuccess: handleGroupCreated,
  });

  const submit = handleSubmit(({ title, description }) => {
    if (isDuplicateNoteGroupTitle(groups, title)) {
      setError('title', { message: formatDuplicateTitleMessage(title) });
      return;
    }

    createNoteGroup({ title, description: description || undefined });
  });

  return (
    <Card variant="outlined" p="m">
      <form onSubmit={submit}>
        <Box gap="sm">
          <FormInput<TNoteGroupFormValues>
            control={control}
            name="title"
            label="Title"
            placeholder="Thesis reading"
            autoFocus
          />
          <FormInput<TNoteGroupFormValues>
            control={control}
            name="description"
            label="Description (optional)"
            placeholder="Highlights for chapter 2"
          />
          <FormInput<TNoteGroupFormValues>
            control={control}
            name="condition"
            label={`${NOTE_GROUP_RULE_LABEL} (optional)`}
            placeholder={NOTE_GROUP_RULE_PLACEHOLDER}
            multiline
          />
          {error && (
            <Text variant="caption" color="statusErrorPrimary">
              {getCreateNoteGroupErrorMessage(error)}
            </Text>
          )}
          <Box flexDirection="row" justifyContent="flex-end" gap="s">
            <Button label="Cancel" variant="secondary" onPress={onClose} />
            <Button label="Create group" variant="primary" htmlType="submit" loading={isPending} />
          </Box>
        </Box>
      </form>
    </Card>
  );
}

export default NoteGroupForm;
