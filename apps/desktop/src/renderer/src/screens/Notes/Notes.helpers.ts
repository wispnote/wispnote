import { TNote } from 'shared/types/note.types';

import { NOTE_CODE_FIRST_LINE } from './Notes.constants';

export function formatCodeLineNumbers({ selectedText, location }: TNote): string {
  const lineNumber = location?.lineNumber;
  const firstLine = typeof lineNumber === 'number' ? lineNumber : NOTE_CODE_FIRST_LINE;

  return selectedText
    .split('\n')
    .map((_line, index) => firstLine + index)
    .join('\n');
}
