import { useNavigate } from '@tanstack/react-router';

import Box from 'components/core/Box';
import Text from 'components/core/Text';

import { NOTE_CODE_STYLE, NOTE_TEXT_COLLAPSED_LINES } from '../NotesFeed.constants';
import { isCodeNote } from '../NotesFeed.helpers';
import { NoteToggle } from '../NotesFeed.styles';
import { TNoteRowProps } from '../NotesFeed.types';
import NoteSourceLine from './NoteSourceLine';

function NoteRow({ note, source, noteGroup }: TNoteRowProps) {
  const navigate = useNavigate();
  const hasUserNote = Boolean(note.userNote);
  const hasSelectedText = Boolean(note.selectedText);
  const isCode = isCodeNote(source);

  function handleOpen() {
    navigate({
      to: '/notes/$noteId',
      params: { noteId: note.id },
      search: { noteGroupId: noteGroup?.id },
    });
  }

  return (
    <Box borderBottom="1px solid" borderColor="borderDivider">
      <NoteToggle type="button" onClick={handleOpen}>
        {hasUserNote && (
          <Text as="span" variant="subtitle" numberOfLines={NOTE_TEXT_COLLAPSED_LINES}>
            {note.userNote}
          </Text>
        )}
        {hasUserNote && hasSelectedText && !isCode && (
          <Box pl="sm" borderLeft="2px solid" borderColor="borderOutline">
            <Text
              as="span"
              variant="quote"
              color="textSecondary"
              numberOfLines={NOTE_TEXT_COLLAPSED_LINES}>
              {note.selectedText}
            </Text>
          </Box>
        )}
        {!hasUserNote && !isCode && (
          <Text as="span" variant="quote" numberOfLines={NOTE_TEXT_COLLAPSED_LINES}>
            {note.selectedText}
          </Text>
        )}
        {isCode && hasSelectedText && (
          <Box overflow="hidden">
            <Text
              as="span"
              variant="mono"
              numberOfLines={NOTE_TEXT_COLLAPSED_LINES}
              style={NOTE_CODE_STYLE}>
              {note.selectedText}
            </Text>
          </Box>
        )}
        <NoteSourceLine note={note} source={source} />
      </NoteToggle>
    </Box>
  );
}

export default NoteRow;
