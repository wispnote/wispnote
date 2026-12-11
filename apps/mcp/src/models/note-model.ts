export enum NoteKind {
  HIGHLIGHT = 'HIGHLIGHT',
  NOTE = 'NOTE',
  IMPORTED = 'IMPORTED',
}

export enum NoteSearchMode {
  KEYWORD = 'KEYWORD',
  SEMANTIC = 'SEMANTIC',
}

export type TNote = {
  id: string;
  sourceId: string;
  kind: NoteKind;
  selectedText: string;
  userNote: string;
  contextBefore: string;
  contextAfter: string;
  section?: string;
  pageNumber?: number;
  windowTitle?: string;
  createdAt: string;
};

export type TNoteListParams = {
  page: number;
  size: number;
  search?: string;
  searchMode?: NoteSearchMode;
  sourceId?: string;
  noteGroupId?: string;
  kind?: NoteKind;
};
