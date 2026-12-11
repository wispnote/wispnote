import { z } from 'zod';

import { NoteClient } from '../clients/note-client.js';
import { NoteGroupClient } from '../clients/note-group-client.js';
import { NoteFormatter } from '../formatters/note-formatter.js';
import { NoteGroupFormatter } from '../formatters/note-group-formatter.js';
import { ToolScope } from '../models/tool-model.js';
import { config } from '../utils/config.js';
import { PaginationHelper } from '../utils/pagination-helper.js';
import { ToolHelper } from '../utils/tool-helper.js';

const ITEM_NAME = 'notes';

const getNoteGroupSchema = z.object({
  group_id: z.uuid().describe('The note group id, as returned by list_note_groups'),
  limit: PaginationHelper.getLimitSchema(config.tools.notes, ITEM_NAME),
  cursor: PaginationHelper.getCursorSchema(ITEM_NAME),
});

const getNoteGroupTool = ToolHelper.defineTool({
  name: 'get_note_group',
  title: 'Get note group',
  description: 'Get one WispNote note group and the notes in it, newest first.',
  inputSchema: getNoteGroupSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const position = PaginationHelper.getPosition(params, config.tools.notes);

    const noteGroup = await NoteGroupClient.getNoteGroupById(
      context.memberAccessToken,
      params.group_id
    );
    const page = await NoteClient.getNotes(context.memberAccessToken, {
      ...position,
      noteGroupId: params.group_id,
    });

    const notes = page.content.map((note) => NoteFormatter.format(note, config.tools.contextLimit));

    return [
      NoteGroupFormatter.format(noteGroup),
      ...notes,
      PaginationHelper.getFooter(page, ITEM_NAME),
    ].join('\n\n');
  },
});

export default getNoteGroupTool;
