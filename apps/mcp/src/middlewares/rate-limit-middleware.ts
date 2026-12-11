import type { Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';

import { ErrorPage } from '../pages/error-page.js';
import { config } from '../utils/config.js';
import { PageHelper } from '../utils/page-helper.js';

const LOGIN_LIMIT_MESSAGE = 'Too many sign-in attempts. Wait a minute, then go back and try again.';

export class RateLimitMiddleware {
  static readonly limitLogin = rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit: config.rateLimit.loginLimit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req: Request, res: Response): void => {
      PageHelper.sendPage(res, ErrorPage.render(LOGIN_LIMIT_MESSAGE), 429);
    },
  });

  static readonly limitRegister = rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit: config.rateLimit.registerLimit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req: Request, res: Response): void => {
      res.status(429).json({
        error: 'slow_down',
        error_description: 'Too many attempts. Try again in a minute.',
      });
    },
  });
}
