import { Code02Icon, TIconComponent } from 'components/Icons';

import SourceKind from 'shared/enums/SourceKind';
import { TNote } from 'shared/types/note.types';
import { TNoteGroup } from 'shared/types/noteGroup.types';
import { TSource } from 'shared/types/source.types';

import {
  DAY_LABEL_TODAY,
  DAY_LABEL_YESTERDAY,
  formatClockTime,
  formatDayLabel,
} from 'helpers/date';

import {
  NOTE_CODE_BUNDLE_IDS,
  NOTE_CODE_BUNDLE_PREFIXES,
  NOTE_GROUP_EMPTY_STATE,
  NOTE_GROUP_SEARCH_PLACEHOLDER,
  NOTE_MAIL_PLACE,
  NOTE_SOURCE_ICON_MAP,
  NOTES_EMPTY_STATE,
  NOTES_MEANING_SEARCH_PLACEHOLDER,
  NOTES_SEARCH_PLACEHOLDER,
} from './NotesFeed.constants';
import { TNotesEmptyState } from './NotesFeed.types';

export function formatNoteLocation({ pageNumber, location, section }: TNote): string {
  const parts: string[] = [];
  const lineNumber = location?.lineNumber;

  if (pageNumber) {
    parts.push(`p. ${pageNumber}`);
  }

  if (typeof lineNumber === 'number') {
    parts.push(`line ${lineNumber}`);
  }

  if (section) {
    parts.push(section);
  }

  return parts.join(' · ');
}

export function formatNotePlace(note: TNote, source?: TSource): string {
  if (source?.kind === SourceKind.MAIL) {
    return NOTE_MAIL_PLACE;
  }

  if (source?.kind === SourceKind.WEB && source.url && URL.canParse(source.url)) {
    return new URL(source.url).hostname.replace(/^www\./, '');
  }

  return formatNoteLocation(note);
}

export function formatNoteTime(createdAt: string): string {
  const dayLabel = formatDayLabel(createdAt);

  if (dayLabel === DAY_LABEL_TODAY) {
    return formatClockTime(createdAt);
  }

  if (dayLabel === DAY_LABEL_YESTERDAY) {
    return dayLabel;
  }

  return new Date(createdAt).toLocaleDateString([], { day: 'numeric', month: 'short' });
}

export function getNotesSearchPlaceholder(
  isMeaningSearch: boolean,
  noteGroup?: TNoteGroup
): string {
  if (isMeaningSearch) {
    return NOTES_MEANING_SEARCH_PLACEHOLDER;
  }

  return noteGroup ? NOTE_GROUP_SEARCH_PLACEHOLDER : NOTES_SEARCH_PLACEHOLDER;
}

export function isCodeNote(source?: TSource): boolean {
  if (source?.kind === SourceKind.FILE) {
    return true;
  }

  const bundleId = source?.bundleId?.toLowerCase();

  if (source?.kind !== SourceKind.APP || !bundleId) {
    return false;
  }

  return (
    NOTE_CODE_BUNDLE_IDS.includes(bundleId) ||
    NOTE_CODE_BUNDLE_PREFIXES.some((prefix) => bundleId.startsWith(prefix))
  );
}

export function getNoteSourceIcon(source?: TSource): TIconComponent | undefined {
  if (!source) {
    return undefined;
  }

  return isCodeNote(source) ? Code02Icon : NOTE_SOURCE_ICON_MAP[source.kind];
}

export function getNotesEmptyState(noteGroup?: TNoteGroup): TNotesEmptyState {
  return noteGroup ? NOTE_GROUP_EMPTY_STATE : NOTES_EMPTY_STATE;
}
