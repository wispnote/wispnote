import Box from 'components/core/Box';
import Text from 'components/core/Text';
import { NOTE_CODE_STYLE } from 'components/NotesFeed';

import { formatCodeLineNumbers } from '../Notes.helpers';
import { TNoteContentProps } from '../Notes.types';

function NoteCode({ note }: TNoteContentProps) {
  return (
    <Box gap="l">
      <Box flexDirection="row" gap="m">
        <Box flexShrink={0}>
          <Text variant="mono" color="textTertiary" textAlign="right" style={NOTE_CODE_STYLE}>
            {formatCodeLineNumbers(note)}
          </Text>
        </Box>
        <Box flex={1} minWidth={0} overflowX="auto">
          <Text variant="mono" style={NOTE_CODE_STYLE}>
            {note.selectedText}
          </Text>
        </Box>
      </Box>
      {note.userNote && (
        <Text variant="body" color="textSecondary">
          {note.userNote}
        </Text>
      )}
    </Box>
  );
}

export default NoteCode;
