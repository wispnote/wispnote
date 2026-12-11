import type { NextFunction, Request, Response } from 'express';

import Logging from './logging.js';
import { OauthError } from './oauth/oauth-helper.js';
import { PageError, PageHelper } from './oauth/page-helper.js';

export class ErrorHelper {
  static errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (error instanceof OauthError) {
      res
        .status(error.statusCode)
        .set('Cache-Control', 'no-store')
        .json({ error: error.error, error_description: error.errorDescription });
      return;
    }
    if (error instanceof PageError) {
      PageHelper.sendErrorPage(res, error.statusCode, error.errorMessage);
      return;
    }

    Logging.error('Unhandled error', error);
    res.status(500).json({
      error: 'server_error',
      error_description: 'An unexpected error occurred. Please try again later.',
    });
  }
}
