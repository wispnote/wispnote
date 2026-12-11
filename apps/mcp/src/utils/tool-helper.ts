import type { z } from 'zod';

import type { TTool } from '../models/tool-model.js';

export function defineTool<TInput extends z.ZodObject>(tool: TTool<TInput>): TTool {
  return tool;
}
