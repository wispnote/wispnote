import { useState } from 'react';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import Input from 'components/core/Input';

import { useUpdateNote } from 'api/notes';
import useToast from 'hooks/useToast';

import {
  NOTE_FIELD_MAX_LENGTH,
  NOTE_FIELD_MAX_ROWS,
  NOTE_FIELD_MIN_ROWS,
  NOTE_FIELD_NAME,
  NOTE_FIELD_PLACEHOLDER,
  NOTE_SAVED_MESSAGE,
} from '../Notes.constants';
import { TNoteContentProps } from '../Notes.types';

function NoteField({ note }: TNoteContentProps) {
  const [draft, setDraft] = useState(note.userNote);
  const { showSuccess } = useToast();
  const { updateNote, isPending, error } = useUpdateNote({ onSuccess: handleSaved });
  const hasChanges = draft.trim() !== note.userNote;

  function handleSaved() {
    showSuccess(NOTE_SAVED_MESSAGE);
  }

  function handleSave() {
    if (hasChanges) {
      updateNote({ noteId: note.id, userNote: draft.trim() });
    }
  }

  function handleRestore() {
    setDraft(note.userNote);
  }

  return (
    <Box gap="s">
      <Input
        name={NOTE_FIELD_NAME}
        value={draft}
        onChangeText={setDraft}
        onPressEnter={handleSave}
        onPressEscape={handleRestore}
        placeholder={NOTE_FIELD_PLACEHOLDER}
        multiline
        borderless
        minRows={NOTE_FIELD_MIN_ROWS}
        maxRows={NOTE_FIELD_MAX_ROWS}
        maxLength={NOTE_FIELD_MAX_LENGTH}
        disabled={isPending}
        error={error?.errorMessage}
      />
      {hasChanges && (
        <Box alignItems="flex-start">
          <Button label="Save" size="small" loading={isPending} onPress={handleSave} />
        </Box>
      )}
    </Box>
  );
}

export default NoteField;
