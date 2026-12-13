import { TNote } from 'shared/types/note.types';
import { TNoteGroup } from 'shared/types/noteGroup.types';
import { TSource } from 'shared/types/source.types';

export type TNotesFeedProps = {
  source?: TSource;
  noteGroup?: TNoteGroup;
};

export type TSourceMap = Record<string, TSource>;

export type TNotesEmptyState = {
  title: string;
  hint: string;
};

export type TNotesTimelineProps = {
  notes: TNote[];
  sourceMap: TSourceMap;
  noteGroup?: TNoteGroup;
  isPending: boolean;
  isError: boolean;
};

export type TNoteRowProps = {
  note: TNote;
  source?: TSource;
  noteGroup?: TNoteGroup;
};

export type TNoteSourceLineProps = {
  note: TNote;
  source?: TSource;
};
