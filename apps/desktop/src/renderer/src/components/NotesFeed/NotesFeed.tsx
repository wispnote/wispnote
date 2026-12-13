import { useMemo, useState } from 'react';

import NoteSearchMode from 'shared/enums/NoteSearchMode';

import Box from 'components/core/Box';
import Input from 'components/core/Input';
import SwitchButton from 'components/core/SwitchButton';
import Text from 'components/core/Text';
import { SearchSmIcon } from 'components/Icons';

import { useGetFeatureFlags, useGetMemberSetting } from 'api/members';
import { useGetNotes } from 'api/notes';
import { useGetSources } from 'api/sources';
import useDebouncedValue from 'hooks/useDebouncedValue';

import {
  NOTES_FIRST_PAGE,
  NOTES_MEANING_SEARCH_LABEL,
  NOTES_MEANING_SEARCH_SWITCH_NAME,
  NOTES_PAGE_SIZE,
  NOTES_SORT,
  SOURCE_LOOKUP_PAGE_SIZE,
} from './NotesFeed.constants';
import { getNotesSearchPlaceholder } from './NotesFeed.helpers';
import { TNotesFeedProps, TSourceMap } from './NotesFeed.types';
import NotesTimeline from './views/NotesTimeline';

function NotesFeed({ source, noteGroup }: TNotesFeedProps) {
  const [search, setSearch] = useState('');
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

  return (
    <Box gap="m">
      <Box flexDirection="row" alignItems="center" gap="m">
        <Box flex={1} minWidth={0}>
          <Input
            name="notes-search"
            value={search}
            onChangeText={handleChangeSearch}
            onPressEnter={handleSubmitSearch}
            leftIcon={SearchSmIcon}
            placeholder={getNotesSearchPlaceholder(isMeaningSearch, noteGroup)}
          />
        </Box>
        {canSearchByMeaning && (
          <Box flexDirection="row" alignItems="center" gap="s">
            <Text
              as="label"
              htmlFor={NOTES_MEANING_SEARCH_SWITCH_NAME}
              variant="body"
              color="textSecondary"
              nowrap>
              {NOTES_MEANING_SEARCH_LABEL}
            </Text>
            <SwitchButton
              name={NOTES_MEANING_SEARCH_SWITCH_NAME}
              value={isMeaningSearchOn}
              onChange={handleChangeMeaningSearch}
              size="small"
            />
          </Box>
        )}
      </Box>
      <NotesTimeline
        notes={data?.content ?? []}
        sourceMap={sourceMap}
        noteGroup={noteGroup}
        isPending={isPending}
        isError={isError}
      />
    </Box>
  );
}

export default NotesFeed;
