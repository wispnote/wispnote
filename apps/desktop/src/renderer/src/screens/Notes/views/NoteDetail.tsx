import { getRouteApi, useRouter } from '@tanstack/react-router';

import ActivityIndicator from 'components/core/ActivityIndicator';
import Box from 'components/core/Box';
import IconButton from 'components/core/IconButton';
import Text from 'components/core/Text';
import { ChevronLeftIcon } from 'components/Icons';
import {
  formatNotePlace,
  getNoteSourceIcon,
  isCodeNote,
  NOTES_FIRST_PAGE,
  SOURCE_LOOKUP_PAGE_SIZE,
} from 'components/NotesFeed';

import { useGetNoteDetail } from 'api/notes';
import { useGetSources } from 'api/sources';

import { NOTE_DETAIL_SOURCE_ICON_SIZE } from '../Notes.constants';
import NoteCode from './NoteCode';
import NoteDetailActions from './NoteDetailActions';
import NotePassage from './NotePassage';

const routeApi = getRouteApi('/main-layout/notes/$noteId');

function NoteDetail() {
  const { noteId } = routeApi.useParams();
  const { noteGroupId } = routeApi.useSearch();
  const router = useRouter();
  const { data: note, isLoading } = useGetNoteDetail({ options: { noteId } });
  const { data: sources } = useGetSources({
    options: { page: NOTES_FIRST_PAGE, size: SOURCE_LOOKUP_PAGE_SIZE },
  });

  function goBack() {
    router.history.back();
  }

  const backButton = <IconButton icon={ChevronLeftIcon} variant="secondary" onPress={goBack} />;

  if (isLoading) {
    return (
      <Box gap="xl">
        <Box alignItems="flex-start">{backButton}</Box>
        <Box py="xxl" alignItems="center">
          <ActivityIndicator color="textTertiary" />
        </Box>
      </Box>
    );
  }

  if (!note) {
    return (
      <Box gap="xl">
        <Box alignItems="flex-start">{backButton}</Box>
        <Box py="xxl" alignItems="center">
          <Text variant="body" color="textSecondary">
            This note no longer exists.
          </Text>
        </Box>
      </Box>
    );
  }

  const source = sources?.content.find((item) => item.id === note.sourceId);
  const SourceIcon = getNoteSourceIcon(source);
  const place = formatNotePlace(note, source);
  const isCode = isCodeNote(source);

  return (
    <Box gap={isCode ? 'l' : 'xl'}>
      <Box flexDirection="row" alignItems="center" gap="s" minWidth={0}>
        {backButton}
        {SourceIcon && (
          <Box flexShrink={0}>
            <SourceIcon
              width={NOTE_DETAIL_SOURCE_ICON_SIZE}
              height={NOTE_DETAIL_SOURCE_ICON_SIZE}
              strokeWidth={1.5}
              iconColor="textSecondary"
            />
          </Box>
        )}
        {source && (
          <Text variant="bodyMedium" numberOfLines={1}>
            {source.title}
          </Text>
        )}
        {place && (
          <Text variant="caption" color="textTertiary" nowrap>
            {place}
          </Text>
        )}
        <Box flex={1} />
        <NoteDetailActions noteId={noteId} noteGroupId={noteGroupId} onDone={goBack} />
      </Box>
      {isCode ? <NoteCode note={note} /> : <NotePassage note={note} />}
    </Box>
  );
}

export default NoteDetail;
