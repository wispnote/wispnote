import Box from 'components/core/Box';
import IconButton from 'components/core/IconButton';
import { Trash01Icon, XCloseIcon } from 'components/Icons';
import NoteGroupPicker from 'components/NoteGroupPicker';

import { useRemoveNoteFromGroup } from 'api/noteGroups';
import { useDeleteNote } from 'api/notes';

import { TNoteDetailActionsProps } from '../Notes.types';

function NoteDetailActions({ noteId, noteGroupId, onDone }: TNoteDetailActionsProps) {
  const { deleteNote, isPending: isDeleting } = useDeleteNote({ onSuccess: onDone });
  const { removeNoteFromGroup, isPending: isRemoving } = useRemoveNoteFromGroup({
    onSuccess: onDone,
  });

  function handleDelete() {
    deleteNote({ noteId });
  }

  function handleRemoveFromGroup() {
    if (noteGroupId) {
      removeNoteFromGroup({ noteGroupId, noteId });
    }
  }

  return (
    <Box flexDirection="row" alignItems="center" gap="xs" flexShrink={0}>
      <NoteGroupPicker noteId={noteId} />
      {noteGroupId && (
        <IconButton
          icon={XCloseIcon}
          variant="secondary"
          size="small"
          loading={isRemoving}
          onPress={handleRemoveFromGroup}
        />
      )}
      <IconButton
        icon={Trash01Icon}
        variant="secondary"
        size="small"
        loading={isDeleting}
        onPress={handleDelete}
      />
    </Box>
  );
}

export default NoteDetailActions;
