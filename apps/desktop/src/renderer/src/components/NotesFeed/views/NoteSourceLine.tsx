import Box from 'components/core/Box';
import Text from 'components/core/Text';

import { NOTE_META_SEPARATOR_HEIGHT, NOTE_SOURCE_ICON_SIZE } from '../NotesFeed.constants';
import { formatNotePlace, formatNoteTime, getNoteSourceIcon } from '../NotesFeed.helpers';
import { TNoteSourceLineProps } from '../NotesFeed.types';

function NoteSourceLine({ note, source }: TNoteSourceLineProps) {
  const SourceIcon = getNoteSourceIcon(source);
  const place = formatNotePlace(note, source);

  return (
    <Box flexDirection="row" alignItems="center" gap="s" minWidth={0}>
      {SourceIcon && (
        <Box flexShrink={0}>
          <SourceIcon
            width={NOTE_SOURCE_ICON_SIZE}
            height={NOTE_SOURCE_ICON_SIZE}
            iconColor="textTertiary"
          />
        </Box>
      )}
      {source && (
        <Text as="span" variant="caption" color="textSecondary" numberOfLines={1}>
          {source.title}
        </Text>
      )}
      {place && (
        <Text as="span" variant="caption" color="textTertiary" nowrap>
          {place}
        </Text>
      )}
      {(source || place) && (
        <Box
          width="1px"
          height={NOTE_META_SEPARATOR_HEIGHT}
          flexShrink={0}
          backgroundColor="borderOutline"
        />
      )}
      <Text as="span" variant="caption" color="textTertiary" nowrap>
        {formatNoteTime(note.createdAt)}
      </Text>
    </Box>
  );
}

export default NoteSourceLine;
