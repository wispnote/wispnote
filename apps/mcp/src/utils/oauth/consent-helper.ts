import type { Response } from 'express';

import type { TOauthRequest } from '../../models/oauth-model.js';
import { LoginHelper } from './login-helper.js';
import { renderConsentPage } from './pages/consent-page.js';
import { AuthorizationRequestHelper } from './authorization-request-helper.js';
import { PageHelper } from './page-helper.js';

export class ConsentHelper {
  static async sendConsentPage(
    res: Response,
    request: TOauthRequest,
    errorMessage?: string
  ): Promise<void> {
    const redirectUrl = new URL(request.redirectUri);
    const html = renderConsentPage({
      appName: await LoginHelper.getAppName(request.appId),
      redirectHost: redirectUrl.host,
      memberEmail: request.memberEmail ?? '',
      scopes: request.scopes,
      csrfToken: AuthorizationRequestHelper.getCsrfToken(request),
      errorMessage,
    });

    PageHelper.sendPage(res, html, errorMessage ? 422 : 200, redirectUrl.origin);
  }
}
