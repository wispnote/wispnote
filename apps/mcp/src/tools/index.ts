import type { TTool } from '../models/tool-model.js';
import getNoteGroupTool from './get-note-group-tool.js';
import getNoteTool from './get-note-tool.js';
import listNoteGroupsTool from './list-note-groups-tool.js';
import listSourcesTool from './list-sources-tool.js';
import searchNotesTool from './search-notes-tool.js';

export const tools: TTool[] = [
  searchNotesTool,
  getNoteTool,
  listSourcesTool,
  listNoteGroupsTool,
  getNoteGroupTool,
];
