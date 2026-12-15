import Box from 'components/core/Box';
import SwitchButton from 'components/core/SwitchButton';
import Text from 'components/core/Text';

import { useGetMemberSetting, useUpdateMemberSetting } from 'api/members';

import {
  AI_PROCESSING_DESCRIPTION,
  AI_PROCESSING_SWITCH_NAME,
  AI_PROCESSING_TITLE,
} from '../Settings.constants';
import { SettingsRow } from '../Settings.styles';

function AiProcessingRow() {
  const { data: memberSetting, isPending: isSettingPending } = useGetMemberSetting();
  const { updateMemberSetting, isPending: isUpdatePending } = useUpdateMemberSetting();

  function handleChange(aiProcessingEnabled: boolean) {
    updateMemberSetting({
      semanticSearchEnabled: aiProcessingEnabled && !!memberSetting?.semanticSearchEnabled,
      aiProcessingEnabled,
    });
  }

  return (
    <SettingsRow>
      <Box gap="xs">
        <Text variant="body">{AI_PROCESSING_TITLE}</Text>
        <Text variant="caption" color="textTertiary">
          {AI_PROCESSING_DESCRIPTION}
        </Text>
      </Box>
      <SwitchButton
        name={AI_PROCESSING_SWITCH_NAME}
        value={memberSetting?.aiProcessingEnabled ?? true}
        onChange={handleChange}
        size="small"
        disabled={isSettingPending || isUpdatePending}
      />
    </SettingsRow>
  );
}

export default AiProcessingRow;
