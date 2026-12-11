import { z } from 'zod';

import { NoteClient } from '../clients/note-client.js';
import { NoteGroupClient } from '../clients/note-group-client.js';
import { ToolScope } from '../models/tool-model.js';
import { decodeCursor, encodeCursor } from '../utils/cursor-helper.js';
import { formatNoteGroup } from '../utils/note-group-formatter.js';
import { formatNote } from '../utils/note-formatter.js';
import { defineTool } from '../utils/tool-helper.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const CONTEXT_LIMIT = 500;

const getNoteGroupSchema = z.object({
  group_id: z.uuid().describe('The note group id, as returned by list_note_groups'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT)
    .optional()
    .describe(`How many notes to return, ${DEFAULT_LIMIT} by default`),
  cursor: z.string().optional().describe('The next_cursor of the previous call, for more notes'),
});

const getNoteGroupTool = defineTool({
  name: 'get_note_group',
  title: 'Get note group',
  description: 'Get one WispNote note group and the notes in it, newest first.',
  inputSchema: getNoteGroupSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const position = params.cursor
      ? decodeCursor(params.cursor)
      : { page: 0, size: params.limit ?? DEFAULT_LIMIT };

    const noteGroup = await NoteGroupClient.getNoteGroupById(
      context.memberAccessToken,
      params.group_id
    );
    const page = await NoteClient.getNotes(context.memberAccessToken, {
      page: position.page,
      size: Math.min(position.size, MAX_LIMIT),
      noteGroupId: params.group_id,
    });

    const notes = page.content.map((note) => formatNote(note, CONTEXT_LIMIT));
    const footer = page.isLastPage
      ? 'No more notes.'
      : `next_cursor: ${encodeCursor({ page: page.page + 1, size: page.size })}`;

    return [formatNoteGroup(noteGroup), ...notes, footer].join('\n\n');
  },
});

export default getNoteGroupTool;
