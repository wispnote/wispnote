import { z } from 'zod';

import { NoteGroupClient } from '../clients/note-group-client.js';
import { NoteGroupFormatter } from '../formatters/note-group-formatter.js';
import { ToolScope } from '../models/tool-model.js';
import { ToolHelper } from '../utils/tool-helper.js';

const listNoteGroupsSchema = z.object({
  query: z
    .string()
    .trim()
    .max(200)
    .optional()
    .describe('Only groups whose title or description contains this text'),
});

const listNoteGroupsTool = ToolHelper.defineTool({
  name: 'list_note_groups',
  title: 'List note groups',
  description:
    'List the note groups the user made in WispNote to collect notes on a topic. Use ' +
    'get_note_group to read the notes of one group.',
  inputSchema: listNoteGroupsSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const noteGroups = await NoteGroupClient.getNoteGroups(
      context.memberAccessToken,
      params.query || undefined
    );

    if (noteGroups.length === 0) {
      return 'No note groups found.';
    }

    return [
      `${noteGroups.length} note group(s).`,
      ...noteGroups.map((noteGroup) => NoteGroupFormatter.format(noteGroup)),
    ].join('\n\n');
  },
});

export default listNoteGroupsTool;
