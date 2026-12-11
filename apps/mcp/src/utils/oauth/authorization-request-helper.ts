import type { Request, Response } from 'express';

import { OauthRequestClient } from '../../clients/oauth-request-client.js';
import type { TOauthRequest } from '../../models/oauth-model.js';
import { config } from '../config.js';
import { HashingHelper } from '../hashing-helper.js';
import { PageHelper } from './page-helper.js';

const REQUEST_COOKIE = 'wispnote_oauth_request';
const COOKIE_PATH = '/oauth';

function readRequestCookie(req: Request): string {
  const cookie = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REQUEST_COOKIE}=`));

  return decodeURIComponent(cookie?.slice(REQUEST_COOKIE.length + 1) ?? '');
}

export class AuthorizationRequestHelper {
  static setRequestCookie(res: Response, requestId: string): void {
    const value = `${requestId}.${HashingHelper.sign('request', requestId)}`;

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

  static async getPendingRequest(req: Request): Promise<TOauthRequest> {
    const [requestId, signature] = readRequestCookie(req).split('.');

    if (!requestId || !signature) {
      throw PageHelper.expiredPage();
    }
    if (!HashingHelper.isEqual(signature, HashingHelper.sign('request', requestId))) {
      throw PageHelper.expiredPage();
    }

    const request = await OauthRequestClient.getActiveRequestById(requestId);

    if (!request) {
      throw PageHelper.expiredPage();
    }

    return request;
  }

  static getCsrfToken(request: TOauthRequest): string {
    return HashingHelper.sign('csrf', request.id);
  }

  static assertCsrfToken(request: TOauthRequest, csrfToken: unknown): void {
    if (
      typeof csrfToken !== 'string' ||
      !HashingHelper.isEqual(csrfToken, AuthorizationRequestHelper.getCsrfToken(request))
    ) {
      throw PageHelper.expiredPage();
    }
  }
}
