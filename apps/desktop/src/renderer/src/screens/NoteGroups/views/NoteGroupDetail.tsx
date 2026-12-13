import { getRouteApi, useNavigate } from '@tanstack/react-router';

import ActivityIndicator from 'components/core/ActivityIndicator';
import Box from 'components/core/Box';
import IconButton from 'components/core/IconButton';
import Text from 'components/core/Text';
import { ChevronLeftIcon } from 'components/Icons';
import NotesFeed from 'components/NotesFeed';

import { useGetNoteGroupDetail } from 'api/noteGroups';

import { NOTE_GROUP_META_SEPARATOR_HEIGHT } from '../NoteGroups.constants';
import { formatNoteGroupMeta } from '../NoteGroups.helpers';
import NoteGroupMenu from './NoteGroupMenu';
import NoteGroupRule from './NoteGroupRule';

const routeApi = getRouteApi('/main-layout/groups/$noteGroupId');

function NoteGroupDetail() {
  const { noteGroupId } = routeApi.useParams();
  const navigate = useNavigate();
  const { data: group, isLoading } = useGetNoteGroupDetail({ options: { noteGroupId } });

  function goBack() {
    navigate({ to: '/groups' });
  }

  const backButton = (
    <IconButton icon={ChevronLeftIcon} variant="secondary" size="small" onPress={goBack} />
  );

  if (isLoading) {
    return (
      <Box gap="ml">
        <Box alignItems="flex-start">{backButton}</Box>
        <Box py="xxl" alignItems="center">
          <ActivityIndicator color="textTertiary" />
        </Box>
      </Box>
    );
  }

  if (!group) {
    return (
      <Box gap="ml">
        <Box alignItems="flex-start">{backButton}</Box>
        <Box py="xxl" alignItems="center">
          <Text variant="body" color="textSecondary">
            This group no longer exists.
          </Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box gap="ml">
      <Box gap="xs">
        <Box flexDirection="row" alignItems="center" gap="s" minWidth={0}>
          {backButton}
          <Box flex={1} minWidth={0}>
            <Text as="h1" variant="title" numberOfLines={1}>
              {group.title}
            </Text>
          </Box>
          <NoteGroupMenu noteGroupId={noteGroupId} onDeleted={goBack} />
        </Box>
        <Box flexDirection="row" alignItems="center" gap="s" minWidth={0}>
          {group.description && (
            <>
              <Text variant="body" color="textSecondary" numberOfLines={1}>
                {group.description}
              </Text>
              <Box
                width="1px"
                height={NOTE_GROUP_META_SEPARATOR_HEIGHT}
                flexShrink={0}
                backgroundColor="borderOutline"
              />
            </>
          )}
          <Text variant="caption" color="textTertiary" nowrap>
            {formatNoteGroupMeta(group.noteCount)}
          </Text>
        </Box>
      </Box>
      <NoteGroupRule noteGroup={group} />
      <NotesFeed noteGroup={group} />
    </Box>
  );
}

export default NoteGroupDetail;
