import type { Request, Response } from 'express';

import { renderErrorPage } from './pages/error-page.js';

const EXPIRED_PAGE_MESSAGE =
  'This sign-in page has expired. Go back to the app and connect WispNote again.';
const RATE_LIMIT_MESSAGE = 'Too many sign-in attempts. Wait a minute, then go back and try again.';

export class PageError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorMessage: string
  ) {
    super(errorMessage);
  }
}

export class PageHelper {
  static expiredPage(): PageError {
    return new PageError(400, EXPIRED_PAGE_MESSAGE);
  }

  static sendPage(res: Response, html: string, statusCode = 200, formActionOrigin?: string): void {
    const formAction = ["'self'", formActionOrigin].filter(Boolean).join(' ');

    res
      .status(statusCode)
      .set({
        'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action ${formAction}`,
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-store',
      })
      .type('html')
      .send(html);
  }

  static sendErrorPage(res: Response, statusCode: number, message: string): void {
    PageHelper.sendPage(res, renderErrorPage(message), statusCode);
  }

  static rateLimitHandler(_req: Request, res: Response): void {
    PageHelper.sendErrorPage(res, 429, RATE_LIMIT_MESSAGE);
  }
}
