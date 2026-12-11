import { z } from 'zod';

import { NoteClient } from '../clients/note-client.js';
import { NoteKind, NoteSearchMode } from '../models/note-model.js';
import { ToolScope } from '../models/tool-model.js';
import { decodeCursor, encodeCursor } from '../utils/cursor-helper.js';
import { formatNote } from '../utils/note-formatter.js';
import { defineTool } from '../utils/tool-helper.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const CONTEXT_LIMIT = 500;

const searchNotesSchema = z.object({
  query: z.string().trim().min(1).max(500).describe('What to look for, in plain words'),
  source_id: z.uuid().optional().describe('Only notes from this source'),
  group_id: z.uuid().optional().describe('Only notes in this note group'),
  kind: z.enum(NoteKind).optional().describe('Only notes of this kind'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT)
    .optional()
    .describe(`How many notes to return, ${DEFAULT_LIMIT} by default`),
  cursor: z.string().optional().describe('The next_cursor of the previous call, for more notes'),
});

const searchNotesTool = defineTool({
  name: 'search_notes',
  title: 'Search notes',
  description:
    'Search the highlights and notes the user saved in WispNote. Send a natural language ' +
    'question or topic as the query: notes are matched by meaning and returned most relevant ' +
    'first. Each result has the note id, the saved text, the user note and the id of the source ' +
    'it came from. Use get_note for the full surrounding text of one note.',
  inputSchema: searchNotesSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const position = params.cursor
      ? decodeCursor(params.cursor)
      : { page: 0, size: params.limit ?? DEFAULT_LIMIT };

    const page = await NoteClient.getNotes(context.memberAccessToken, {
      page: position.page,
      size: Math.min(position.size, MAX_LIMIT),
      search: params.query,
      searchMode: NoteSearchMode.SEMANTIC,
      sourceId: params.source_id,
      noteGroupId: params.group_id,
      kind: params.kind,
    });

    if (page.content.length === 0) {
      return 'No notes matched.';
    }

    const first = page.page * page.size + 1;
    const last = page.page * page.size + page.content.length;
    const summary = `Notes ${first} to ${last} of ${page.totalElements}.`;
    const notes = page.content.map((note) => formatNote(note, CONTEXT_LIMIT));
    const footer = page.isLastPage
      ? 'No more notes.'
      : `next_cursor: ${encodeCursor({ page: page.page + 1, size: page.size })}`;

    return [summary, ...notes, footer].join('\n\n');
  },
});

export default searchNotesTool;
