import { z } from 'zod';

import { SourceClient } from '../clients/source-client.js';
import { SourceKind } from '../models/source-model.js';
import { ToolScope } from '../models/tool-model.js';
import { decodeCursor, encodeCursor } from '../utils/cursor-helper.js';
import { formatSource } from '../utils/source-formatter.js';
import { defineTool } from '../utils/tool-helper.js';

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 50;

const listSourcesSchema = z.object({
  kind: z.enum(SourceKind).optional().describe('Only sources of this kind'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_LIMIT)
    .optional()
    .describe(`How many sources to return, ${DEFAULT_LIMIT} by default`),
  cursor: z.string().optional().describe('The next_cursor of the previous call, for more sources'),
});

const listSourcesTool = defineTool({
  name: 'list_sources',
  title: 'List sources',
  description:
    'List the places the user saved notes from in WispNote: web pages, PDFs, files, mails and ' +
    'apps. Most recently used first. Pass a source id to search_notes as source_id to read the ' +
    'notes of one source.',
  inputSchema: listSourcesSchema,
  annotations: { readOnlyHint: true, openWorldHint: false },
  requiredScopes: [ToolScope.NOTES_READ],
  async handler(params, context) {
    const position = params.cursor
      ? decodeCursor(params.cursor)
      : { page: 0, size: params.limit ?? DEFAULT_LIMIT };

    const page = await SourceClient.getSources(context.memberAccessToken, {
      page: position.page,
      size: Math.min(position.size, MAX_LIMIT),
      kind: params.kind,
    });

    if (page.content.length === 0) {
      return 'No sources found.';
    }

    const first = page.page * page.size + 1;
    const last = page.page * page.size + page.content.length;
    const summary = `Sources ${first} to ${last} of ${page.totalElements}.`;
    const sources = page.content.map(formatSource);
    const footer = page.isLastPage
      ? 'No more sources.'
      : `next_cursor: ${encodeCursor({ page: page.page + 1, size: page.size })}`;

    return [summary, ...sources, footer].join('\n\n');
  },
});

export default listSourcesTool;
