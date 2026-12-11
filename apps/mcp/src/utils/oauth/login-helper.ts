import type { Response } from 'express';

import { MemberClient } from '../../clients/member-client.js';
import { OauthAppClient } from '../../clients/oauth-app-client.js';
import { OauthRequestClient } from '../../clients/oauth-request-client.js';
import type { TMemberTokens } from '../../models/member-model.js';
import type { TOauthRequest } from '../../models/oauth-model.js';
import { BackendError } from '../backend-helper.js';
import { config } from '../config.js';
import { EncryptionHelper } from '../encryption-helper.js';
import { renderLoginPage } from './pages/login-page.js';
import { AuthorizationRequestHelper } from './authorization-request-helper.js';
import { PageHelper } from './page-helper.js';

const UNKNOWN_APP_NAME = 'an app';
const GENERIC_LOGIN_ERROR = 'Sign-in did not work. Please try again.';
const LOGIN_ERRORS: Record<string, string> = {
  EMAIL_NOT_VERIFIED: 'Verify your email in the WispNote app first, then try again.',
  ACCESS_PENDING: 'Your account is waiting for approval.',
  ACCESS_REJECTED: 'Your account was not approved.',
  GOOGLE_ACCOUNT_NOT_FOUND:
    'No WispNote account was found for this Google account. Sign up in the WispNote app first.',
  GOOGLE_LOGIN_FAILED: 'Google sign-in could not be completed. Please try again.',
};

export class LoginHelper {
  static async getAppName(appId: string): Promise<string> {
    const app = await OauthAppClient.getAppById(appId);

    return app?.name ?? UNKNOWN_APP_NAME;
  }

  static getErrorMessage(error: unknown): string {
    if (!(error instanceof BackendError) || error.statusCode >= 500) {
      return GENERIC_LOGIN_ERROR;
    }
    if (error.errorCode && LOGIN_ERRORS[error.errorCode]) {
      return LOGIN_ERRORS[error.errorCode];
    }
    return error.statusCode === 422 ? error.errorMessage : 'Email or password is incorrect.';
  }

  static async sendLoginPage(
    res: Response,
    request: TOauthRequest,
    errorMessage?: string,
    email?: string
  ): Promise<void> {
    const html = renderLoginPage({
      appName: await LoginHelper.getAppName(request.appId),
      csrfToken: AuthorizationRequestHelper.getCsrfToken(request),
      isGoogleEnabled: config.google.isEnabled,
      email,
      errorMessage,
    });

    PageHelper.sendPage(res, html, errorMessage ? 422 : 200);
  }

  static async completeLogin(
    res: Response,
    request: TOauthRequest,
    tokens: TMemberTokens
  ): Promise<void> {
    const member = await MemberClient.getMe(tokens.accessToken);

    await OauthRequestClient.updateMember(
      request.id,
      member.id,
      member.email,
      EncryptionHelper.encryptMemberTokens(tokens, request.id)
    );

    res.redirect(303, '/oauth/consent');
  }
}
