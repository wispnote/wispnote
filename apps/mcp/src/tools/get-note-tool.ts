import { z } from 'zod';

import { NoteClient } from '../clients/note-client.js';
import { NoteFormatter } from '../formatters/note-formatter.js';
import { ToolScope } from '../models/tool-model.js';
import { ToolHelper } from '../utils/tool-helper.js';

const getNoteSchema = z.object({
  note_id: z.uuid().describe('The note id, as returned by search_notes'),
});

const getNoteTool = ToolHelper.defineTool({
  name: 'get_note',
  title: 'Get note',
  description:
    'Get one WispNote note by id, with the full text that surrounded the highlight in its source.',
  inputSchema: getNoteSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const note = await NoteClient.getNoteById(context.memberAccessToken, params.note_id);

    return NoteFormatter.format(note);
  },
});

export default getNoteTool;
