import type { Request, Response } from 'express';
import type { z } from 'zod';

export class OauthError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly error: string,
    public readonly errorDescription: string
  ) {
    super(errorDescription);
  }
}

export class OauthHelper {
  static invalidRequest(description: string): OauthError {
    return new OauthError(400, 'invalid_request', description);
  }

  static invalidGrant(description: string): OauthError {
    return new OauthError(400, 'invalid_grant', description);
  }

  static parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw OauthHelper.invalidRequest(
        issue ? `${issue.path.join('.')}: ${issue.message}` : 'Invalid request.'
      );
    }
    return parsed.data;
  }

  static rateLimitHandler(_req: Request, res: Response): void {
    res.status(429).json({
      error: 'slow_down',
      error_description: 'Too many attempts. Try again in a minute.',
    });
  }
}
