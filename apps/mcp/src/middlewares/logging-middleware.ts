import type { NextFunction, Request, Response } from 'express';

import { Logging } from '../utils/logging.js';

export class LoggingMiddleware {
  static logRequest(this: void, req: Request, res: Response, next: NextFunction): void {
    const startedAt = Date.now();
    const path = req.path;

    res.on('finish', () => {
      const line = `${req.method} ${path} ${res.statusCode} ${Date.now() - startedAt}ms`;

      if (res.statusCode >= 500) {
        Logging.error(line);
      } else if (res.statusCode >= 400) {
        Logging.warning(line);
      } else {
        Logging.info(line);
      }
    });
    next();
  }
}
