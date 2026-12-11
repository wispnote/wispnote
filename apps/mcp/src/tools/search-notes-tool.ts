import { z } from 'zod';

import { NoteClient } from '../clients/note-client.js';
import { NoteFormatter } from '../formatters/note-formatter.js';
import { NoteKind, NoteSearchMode } from '../models/note-model.js';
import { ToolScope } from '../models/tool-model.js';
import { MemberService } from '../services/member-service.js';
import { config } from '../utils/config.js';
import { PaginationHelper } from '../utils/pagination-helper.js';
import { ToolHelper } from '../utils/tool-helper.js';

const ITEM_NAME = 'notes';
const SEMANTIC_SEARCH_OFF_MESSAGE =
  'No notes matched. Search by meaning is off for this WispNote account, so only notes that ' +
  'contain every word of the query are found. Tell the user they can turn on "Search by ' +
  'meaning" in the WispNote app settings, or search again with a single keyword.';

const searchNotesSchema = z.object({
  query: z
    .string()
    .trim()
    .max(500)
    .optional()
    .describe('What to look for, in plain words. Leave out to list notes, newest first'),
  source_id: z.uuid().optional().describe('Only notes from this source'),
  group_id: z.uuid().optional().describe('Only notes in this note group'),
  kind: z.enum(NoteKind).optional().describe('Only notes of this kind'),
  limit: PaginationHelper.getLimitSchema(config.tools.notes, ITEM_NAME),
  cursor: PaginationHelper.getCursorSchema(ITEM_NAME),
});

const searchNotesTool = ToolHelper.defineTool({
  name: 'search_notes',
  title: 'Search notes',
  description:
    'Search the highlights and notes the user saved in WispNote. Send a natural language ' +
    'question or topic as the query: notes are matched by meaning and returned most relevant ' +
    'first. Without a query it lists notes newest first, which with source_id or group_id reads ' +
    'the notes of one source or group. Each result has the note id, the saved text, the user ' +
    'note and the id of the source it came from. Use get_note for the full surrounding text of ' +
    'one note.',
  inputSchema: searchNotesSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const position = PaginationHelper.getPosition(params, config.tools.notes);

    const page = await NoteClient.getNotes(context.memberAccessToken, {
      ...position,
      search: params.query || undefined,
      searchMode: params.query ? NoteSearchMode.SEMANTIC : undefined,
      sourceId: params.source_id,
      noteGroupId: params.group_id,
      kind: params.kind,
    });

    if (page.content.length === 0) {
      if (!params.query) {
        return 'No notes found.';
      }

      const isSemanticSearchOn = await MemberService.isSemanticSearchOn(context.memberAccessToken);

      return isSemanticSearchOn ? 'No notes matched.' : SEMANTIC_SEARCH_OFF_MESSAGE;
    }

    const notes = page.content.map((note) => NoteFormatter.format(note, config.tools.contextLimit));

    return [
      PaginationHelper.getSummary(page, ITEM_NAME),
      ...notes,
      PaginationHelper.getFooter(page, ITEM_NAME),
    ].join('\n\n');
  },
});

export default searchNotesTool;
