import { z } from 'zod';

import { SourceClient } from '../clients/source-client.js';
import { SourceFormatter } from '../formatters/source-formatter.js';
import { SourceKind } from '../models/source-model.js';
import { ToolScope } from '../models/tool-model.js';
import { config } from '../utils/config.js';
import { PaginationHelper } from '../utils/pagination-helper.js';
import { ToolHelper } from '../utils/tool-helper.js';

const ITEM_NAME = 'sources';

const listSourcesSchema = z.object({
  kind: z.enum(SourceKind).optional().describe('Only sources of this kind'),
  limit: PaginationHelper.getLimitSchema(config.tools.sources, ITEM_NAME),
  cursor: PaginationHelper.getCursorSchema(ITEM_NAME),
});

const listSourcesTool = ToolHelper.defineTool({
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
    const position = PaginationHelper.getPosition(params, config.tools.sources);

    const page = await SourceClient.getSources(context.memberAccessToken, {
      ...position,
      kind: params.kind,
    });

    if (page.content.length === 0) {
      return 'No sources found.';
    }

    const sources = page.content.map((source) => SourceFormatter.format(source));

    return [
      PaginationHelper.getSummary(page, ITEM_NAME),
      ...sources,
      PaginationHelper.getFooter(page, ITEM_NAME),
    ].join('\n\n');
  },
});

export default listSourcesTool;
