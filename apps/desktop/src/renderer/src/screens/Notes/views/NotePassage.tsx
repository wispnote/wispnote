import Box from 'components/core/Box';
import Text from 'components/core/Text';

import { NOTE_PASSAGE_MAX_WIDTH } from '../Notes.constants';
import { TNoteContentProps } from '../Notes.types';

function NotePassage({ note }: TNoteContentProps) {
  const hasSelectedText = Boolean(note.selectedText);

  return (
    <Box gap="l" maxWidth={NOTE_PASSAGE_MAX_WIDTH}>
      {hasSelectedText && (
        <Text variant="quote">
          {note.contextBefore && (
            <Text as="span" variant="quote" color="textTertiary">
              {note.contextBefore}{' '}
            </Text>
          )}
          {note.selectedText}
          {note.contextAfter && (
            <Text as="span" variant="quote" color="textTertiary">
              {' '}
              {note.contextAfter}
            </Text>
          )}
        </Text>
      )}
      {note.userNote && (
        <Text
          variant={hasSelectedText ? 'body' : 'subtitle'}
          color={hasSelectedText ? 'textSecondary' : 'textPrimary'}>
          {note.userNote}
        </Text>
      )}
    </Box>
  );
}

export default NotePassage;
