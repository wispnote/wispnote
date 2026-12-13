import { CSSProperties } from 'react';

import SourceKind from 'shared/enums/SourceKind';
import { TNotesFilterParams } from 'shared/types/note.types';

import {
  BookOpen01Icon,
  Code02Icon,
  File06Icon,
  Globe01Icon,
  Mail01Icon,
  TIconComponent,
} from 'components/Icons';

import { TNotesEmptyState } from './NotesFeed.types';

export const NOTES_FIRST_PAGE = 0;
export const NOTES_PAGE_SIZE = 100;
export const NOTES_SORT: Pick<TNotesFilterParams, 'sortBy' | 'isAscending'> = {
  sortBy: 'createdAt',
  isAscending: false,
};

export const SOURCE_LOOKUP_PAGE_SIZE = 100;

export const NOTE_TEXT_COLLAPSED_LINES = 2;
export const NOTE_SOURCE_ICON_SIZE = 12;
export const NOTE_META_SEPARATOR_HEIGHT = 12;
export const NOTE_CODE_STYLE: CSSProperties = { whiteSpace: 'pre' };
export const NOTE_MAIL_PLACE = 'Mail';
export const NOTES_SEARCH_PLACEHOLDER = 'Search notes';
export const NOTE_GROUP_SEARCH_PLACEHOLDER = 'Search this group';
export const NOTES_MEANING_SEARCH_PLACEHOLDER = 'Describe what you remember';
export const NOTES_MEANING_SEARCH_LABEL = 'By meaning';
export const NOTES_MEANING_SEARCH_SWITCH_NAME = 'notes-meaning-search';

export const NOTE_SOURCE_ICON_MAP: Record<SourceKind, TIconComponent> = {
  [SourceKind.WEB]: Globe01Icon,
  [SourceKind.PDF]: File06Icon,
  [SourceKind.FILE]: Code02Icon,
  [SourceKind.MAIL]: Mail01Icon,
  [SourceKind.APP]: BookOpen01Icon,
};

export const NOTE_CODE_BUNDLE_IDS = [
  'com.microsoft.vscode',
  'com.microsoft.vscodeinsiders',
  'com.visualstudio.code.oss',
  'com.todesktop.230313mzl4w4u92',
  'dev.zed.zed',
  'com.apple.dt.xcode',
  'com.sublimetext.4',
  'com.sublimetext.3',
  'com.github.atom',
  'com.panic.nova',
];
export const NOTE_CODE_BUNDLE_PREFIXES = ['com.jetbrains.', 'com.google.android.studio'];

export const NOTES_EMPTY_STATE: TNotesEmptyState = {
  title: 'Nothing here yet.',
  hint: 'Select text anywhere, hold ⌃ and tap ⇧ twice.',
};

export const NOTE_GROUP_EMPTY_STATE: TNotesEmptyState = {
  title: 'Nothing in this group yet.',
  hint: 'Open a note and use the folder button to add it.',
};
