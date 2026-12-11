import type { NextFunction, Request, Response } from 'express';

import {
  AppRedirectError,
  BackendError,
  BackendUnreachableError,
  OauthError,
  PageError,
} from '../models/error-model.js';
import { ErrorPage } from '../pages/error-page.js';
import { Logging } from '../utils/logging.js';
import { PageHelper } from '../utils/page-helper.js';

export class ErrorMiddleware {
  static handleError(
    this: void,
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
  ): void {
    if (error instanceof OauthError) {
      res
        .status(error.statusCode)
        .set('Cache-Control', 'no-store')
        .json({ error: error.error, error_description: error.errorDescription });
      return;
    }
    if (error instanceof PageError) {
      PageHelper.sendPage(res, ErrorPage.render(error.errorMessage), error.statusCode);
      return;
    }
    if (error instanceof AppRedirectError) {
      res.redirect(error.redirectUrl);
      return;
    }
    if (error instanceof BackendError || error instanceof BackendUnreachableError) {
      Logging.warning('Backend call failed', error.message);
      res.status(503).json({
        error: 'temporarily_unavailable',
        error_description: 'WispNote is not reachable right now. Please try again shortly.',
      });
      return;
    }

    Logging.error('Unhandled error', error);
    res.status(500).json({
      error: 'server_error',
      error_description: 'An unexpected error occurred. Please try again later.',
    });
  }
}
