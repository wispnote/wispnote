import type { z } from 'zod';

import { OauthError, PageError } from '../models/error-model.js';

export class ValidationHelper {
  static parseOauth<TData>(schema: z.ZodType<TData>, data: unknown): TData {
    const parsed = schema.safeParse(data);

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw OauthError.invalidRequest(
        issue ? `${issue.path.join('.')}: ${issue.message}` : 'Invalid request.'
      );
    }

    return parsed.data;
  }

  static parsePage<TData>(schema: z.ZodType<TData>, data: unknown, errorMessage?: string): TData {
    const parsed = schema.safeParse(data);

    if (!parsed.success) {
      throw errorMessage ? new PageError(400, errorMessage) : PageError.expired();
    }

    return parsed.data;
  }
}
