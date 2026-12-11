import type { Response } from 'express';

export class PageHelper {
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
}
