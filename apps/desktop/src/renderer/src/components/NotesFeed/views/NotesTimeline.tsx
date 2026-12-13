import Box from 'components/core/Box';
import Text from 'components/core/Text';

import { getNotesEmptyState } from '../NotesFeed.helpers';
import { TNotesTimelineProps } from '../NotesFeed.types';
import NoteRow from './NoteRow';

function NotesTimeline({ notes, sourceMap, noteGroup, isPending, isError }: TNotesTimelineProps) {
  if (isPending) {
    return <></>;
  }

  if (isError) {
    return (
      <Box py="xxl" alignItems="center">
        <Text variant="body" color="statusErrorPrimary">
          Notes could not be loaded.
        </Text>
      </Box>
    );
  }

  if (!notes.length) {
    const emptyState = getNotesEmptyState(noteGroup);

    return (
      <Box py="xxl" alignItems="center" gap="s">
        <Text variant="body" color="textSecondary">
          {emptyState.title}
        </Text>
        <Text variant="body" color="textTertiary">
          {emptyState.hint}
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      {notes.map((note) => (
        <NoteRow
          key={note.id}
          note={note}
          source={sourceMap[note.sourceId]}
          noteGroup={noteGroup}
        />
      ))}
    </Box>
  );
}

export default NotesTimeline;
