import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import FormInput from 'components/core/FormInput';
import Text from 'components/core/Text';

import { useUpdateAutomation } from 'api/automations';
import { isManualAutomation } from 'helpers/automation';

import { ruleSchema } from '../Automations.constants';
import { getAutomationText } from '../Automations.helpers';
import { TRuleEditorProps, TRuleFormValues } from '../Automations.types';

function RuleEditor({ automation, onClose, onSaved, children }: TRuleEditorProps) {
  const { control, handleSubmit } = useForm<TRuleFormValues>({
    resolver: yupResolver(ruleSchema),
    defaultValues: { ruleText: getAutomationText(automation) },
  });

  const isManual = isManualAutomation(automation);

  const { updateAutomation, isPending, error } = useUpdateAutomation({
    onSuccess: () => {
      if (!isManual) {
        onSaved();
      }

      onClose();
    },
  });

  const submit = handleSubmit(({ ruleText }) => {
    const nextText = ruleText.trim();

    if (nextText === getAutomationText(automation).trim()) {
      onClose();
      return;
    }

    if (isManual) {
      updateAutomation({ automationId: automation.id, condition: nextText });
      return;
    }

    updateAutomation({ automationId: automation.id, ruleText: nextText });
  });

  return (
    <form onSubmit={submit}>
      <Box gap="s">
        <FormInput<TRuleFormValues>
          control={control}
          name="ruleText"
          size="large"
          autoFocus
          multiline
          disabled={isPending}
          onPressEnter={submit}
          onPressEscape={onClose}
        />
        {children}
        <Box flexDirection="row" alignItems="center" gap="s">
          <Button
            label={isManual ? 'Save' : 'Save and check'}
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

export default RuleEditor;
