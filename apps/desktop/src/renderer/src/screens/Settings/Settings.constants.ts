import { TColorScheme } from 'shared/types/settings.types';

import { TSegmentedControlOption } from 'components/core/SegmentedControl';

import { TShortcut, TShortcutKey } from './Settings.types';

export const SETTINGS_PAGE_DESCRIPTION = 'Shortcuts and appearance. Engine and account come later.';

export const APPEARANCE_DESCRIPTION = 'Light and dark are both taken from the palette.';

export const AI_PROCESSING_TITLE = 'AI features';

export const AI_PROCESSING_DESCRIPTION =
  'Sends your notes and rules to OpenAI to sort them into groups.';

export const AI_PROCESSING_SWITCH_NAME = 'aiProcessingEnabled';

export const SEMANTIC_SEARCH_TITLE = 'Search by meaning';

export const SEMANTIC_SEARCH_DESCRIPTION =
  'Sends each new note to OpenAI so it can be found by meaning. Notes saved while this is off are not sent.';

export const SEMANTIC_SEARCH_SWITCH_NAME = 'semanticSearchEnabled';

export const COLOR_SCHEME_OPTIONS: Array<TSegmentedControlOption<TColorScheme>> = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export const SWATCH_SIZE = 36;

const CONTROL_KEY: TShortcutKey = { glyph: '⌃', label: 'control' };
const SHIFT_KEY: TShortcutKey = { glyph: '⇧', label: 'shift' };

export const SHORTCUTS: TShortcut[] = [
  {
    id: 'show_panel',
    action: 'Quick note',
    description: 'Opens the panel with the note field ready to type.',
    hold: CONTROL_KEY,
    tap: SHIFT_KEY,
    isTwice: false,
  },
  {
    id: 'quick_highlight',
    action: 'Quick highlight',
    description: 'Saves the selection straight away. No window opens.',
    hold: CONTROL_KEY,
    tap: SHIFT_KEY,
    isTwice: true,
  },
];
