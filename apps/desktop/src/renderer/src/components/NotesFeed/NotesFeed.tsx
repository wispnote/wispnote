import { useMemo, useState } from 'react';

import NoteSearchMode from 'shared/enums/NoteSearchMode';

import Box from 'components/core/Box';
import Input from 'components/core/Input';
import SegmentedControl from 'components/core/SegmentedControl';
import SwitchButton from 'components/core/SwitchButton';

import { useGetFeatureFlags, useGetMemberSetting } from 'api/members';
import { useGetNotes } from 'api/notes';
import { useGetSources } from 'api/sources';
import useDebouncedValue from 'hooks/useDebouncedValue';

import {
  NOTE_KIND_FILTER_ALL,
  NOTE_KIND_FILTER_OPTIONS,
  NOTES_FIRST_PAGE,
  NOTES_MEANING_SEARCH_LABEL,
  NOTES_MEANING_SEARCH_PLACEHOLDER,
  NOTES_MEANING_SEARCH_SWITCH_NAME,
  NOTES_PAGE_SIZE,
  NOTES_SEARCH_PLACEHOLDER,
  NOTES_SEARCH_WIDTH,
  NOTES_SORT,
  SOURCE_LOOKUP_PAGE_SIZE,
} from './NotesFeed.constants';
import { TNoteKindFilter, TNotesFeedProps, TSourceMap } from './NotesFeed.types';
import NotesTimeline from './views/NotesTimeline';

function NotesFeed({ source, noteGroup }: TNotesFeedProps) {
  const [kindFilter, setKindFilter] = useState<TNoteKindFilter>(NOTE_KIND_FILTER_ALL);
  const [search, setSearch] = useState('');
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [isMeaningSearchOn, setIsMeaningSearchOn] = useState(false);
  const debouncedSearch = useDebouncedValue(search).trim();

  const { data: featureFlags } = useGetFeatureFlags();
  const { data: memberSetting } = useGetMemberSetting({
    queryParams: { enabled: Boolean(featureFlags?.semanticSearchAvailable) },
  });

  const canSearchByMeaning = Boolean(
    featureFlags?.semanticSearchAvailable && memberSetting?.semanticSearchEnabled
  );
  const isMeaningSearch = canSearchByMeaning && isMeaningSearchOn;
  const activeSearch = isMeaningSearch ? submittedSearch : debouncedSearch;

  const { data, isPending, isError } = useGetNotes({
    options: {
      page: NOTES_FIRST_PAGE,
      size: NOTES_PAGE_SIZE,
      ...NOTES_SORT,
      sourceId: source?.id,
      noteGroupId: noteGroup?.id,
      kind: kindFilter === NOTE_KIND_FILTER_ALL ? undefined : kindFilter,
      search: activeSearch || undefined,
      searchMode: isMeaningSearch && activeSearch ? NoteSearchMode.SEMANTIC : undefined,
    },
  });
  const { data: sources } = useGetSources({
    options: { page: NOTES_FIRST_PAGE, size: SOURCE_LOOKUP_PAGE_SIZE },
    queryParams: { enabled: !source },
  });

  const sourceMap = useMemo<TSourceMap>(() => {
    if (source) {
      return { [source.id]: source };
    }

    return Object.fromEntries((sources?.content ?? []).map((item) => [item.id, item]));
  }, [source, sources]);

  function handleChangeSearch(value: string) {
    setSearch(value);

    if (!value.trim()) {
      setSubmittedSearch('');
    }
  }

  function handleSubmitSearch() {
    setSubmittedSearch(search.trim());
  }

  function handleChangeMeaningSearch(value: boolean) {
    setIsMeaningSearchOn(value);
    setSubmittedSearch(search.trim());
  }

  function handleToggleNote(noteId: string) {
    setOpenNoteId((current) => (current === noteId ? null : noteId));
  }

  return (
    <Box gap="l">
      <Box flexDirection="row" alignItems="center" justifyContent="space-between" gap="sm">
        <SegmentedControl
          options={NOTE_KIND_FILTER_OPTIONS}
          value={kindFilter}
          onChange={setKindFilter}
          size="small"
        />
        <Box flexDirection="row" alignItems="center" gap="sm">
          {canSearchByMeaning && (
            <SwitchButton
              name={NOTES_MEANING_SEARCH_SWITCH_NAME}
              value={isMeaningSearchOn}
              onChange={handleChangeMeaningSearch}
              size="small"
              label={NOTES_MEANING_SEARCH_LABEL}
            />
          )}
          <Box width={NOTES_SEARCH_WIDTH}>
            <Input
              name="notes-search"
              value={search}
              onChangeText={handleChangeSearch}
              onPressEnter={handleSubmitSearch}
              placeholder={
                isMeaningSearch ? NOTES_MEANING_SEARCH_PLACEHOLDER : NOTES_SEARCH_PLACEHOLDER
              }
            />
          </Box>
        </Box>
      </Box>
      <NotesTimeline
        notes={data?.content ?? []}
        sourceMap={sourceMap}
        noteGroup={noteGroup}
        openNoteId={openNoteId}
        isPending={isPending}
        isError={isError}
        onToggleNote={handleToggleNote}
      />
    </Box>
  );
}

export default NotesFeed;
