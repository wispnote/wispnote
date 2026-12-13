import { TNote } from 'shared/types/note.types';

export type TNoteDetailSearch = {
  noteGroupId?: string;
};

export type TNoteContentProps = {
  note: TNote;
};

export type TNoteDetailActionsProps = {
  noteId: string;
  noteGroupId?: string;
  onDone: () => void;
};
