import Box from 'components/core/Box';
import SwitchButton from 'components/core/SwitchButton';
import Text from 'components/core/Text';

import { useGetMemberSetting, useUpdateMemberSetting } from 'api/members';

import {
  SEMANTIC_SEARCH_DESCRIPTION,
  SEMANTIC_SEARCH_SWITCH_NAME,
  SEMANTIC_SEARCH_TITLE,
} from '../Settings.constants';
import { SettingsRow } from '../Settings.styles';

function SemanticSearchRow() {
  const { data: memberSetting, isPending: isSettingPending } = useGetMemberSetting();
  const { updateMemberSetting, isPending: isUpdatePending } = useUpdateMemberSetting();

  function handleChange(semanticSearchEnabled: boolean) {
    updateMemberSetting({ semanticSearchEnabled });
  }

  return (
    <SettingsRow>
      <Box gap="xs">
        <Text variant="body">{SEMANTIC_SEARCH_TITLE}</Text>
        <Text variant="caption" color="textTertiary">
          {SEMANTIC_SEARCH_DESCRIPTION}
        </Text>
      </Box>
      <SwitchButton
        name={SEMANTIC_SEARCH_SWITCH_NAME}
        value={memberSetting?.semanticSearchEnabled ?? false}
        onChange={handleChange}
        size="small"
        disabled={
          isSettingPending || isUpdatePending || memberSetting?.aiProcessingEnabled === false
        }
      />
    </SettingsRow>
  );
}

export default SemanticSearchRow;
