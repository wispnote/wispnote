import type { Request, Response } from 'express';

import { PageError } from '../models/error-model.js';
import { config } from './config.js';
import { HashingHelper } from './hashing-helper.js';

const REQUEST_COOKIE = 'wispnote_oauth_request';
const COOKIE_PATH = '/oauth';
const REQUEST_PURPOSE = 'request';
const CSRF_PURPOSE = 'csrf';

function readRequestCookie(req: Request): string {
  const cookie = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REQUEST_COOKIE}=`));

  return decodeURIComponent(cookie?.slice(REQUEST_COOKIE.length + 1) ?? '');
}

export class AuthorizationRequestHelper {
  static setRequestCookie(res: Response, requestId: string): void {
    const value = `${requestId}.${HashingHelper.sign(REQUEST_PURPOSE, requestId)}`;

    res.cookie(REQUEST_COOKIE, value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      path: COOKIE_PATH,
      maxAge: config.oauth.requestTtlSeconds * 1000,
    });
  }

  static clearRequestCookie(res: Response): void {
    res.clearCookie(REQUEST_COOKIE, { path: COOKIE_PATH });
  }

  static getRequestId(req: Request): string {
    const [requestId, signature] = readRequestCookie(req).split('.');

    if (!requestId || !signature) {
      throw PageError.expired();
    }
    if (!HashingHelper.isEqual(signature, HashingHelper.sign(REQUEST_PURPOSE, requestId))) {
      throw PageError.expired();
    }

    return requestId;
  }

  static getCsrfToken(requestId: string): string {
    return HashingHelper.sign(CSRF_PURPOSE, requestId);
  }

  static assertCsrfToken(requestId: string, csrfToken: string): void {
    if (!HashingHelper.isEqual(csrfToken, AuthorizationRequestHelper.getCsrfToken(requestId))) {
      throw PageError.expired();
    }
  }
}
