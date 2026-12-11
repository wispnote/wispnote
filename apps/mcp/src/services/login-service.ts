import { MemberClient } from '../clients/member-client.js';
import { OauthAppClient } from '../clients/oauth-app-client.js';
import { OauthRequestClient } from '../clients/oauth-request-client.js';
import { BackendError, BackendErrorCode } from '../models/error-model.js';
import type { TMemberTokens } from '../models/member-model.js';
import type { TOauthRequest } from '../models/oauth-model.js';
import { LoginPage } from '../pages/login-page.js';
import { AuthorizationRequestHelper } from '../utils/authorization-request-helper.js';
import { config } from '../utils/config.js';

const UNKNOWN_APP_NAME = 'an app';
const GENERIC_LOGIN_ERROR = 'Sign-in did not work. Please try again.';
const LOGIN_ERRORS: Record<string, string> = {
  [BackendErrorCode.EMAIL_NOT_VERIFIED]:
    'Verify your email in the WispNote app first, then try again.',
  [BackendErrorCode.ACCESS_PENDING]: 'Your account is waiting for approval.',
  [BackendErrorCode.ACCESS_REJECTED]: 'Your account was not approved.',
  [BackendErrorCode.GOOGLE_ACCOUNT_NOT_FOUND]:
    'No WispNote account was found for this Google account. Sign up in the WispNote app first.',
  [BackendErrorCode.GOOGLE_LOGIN_FAILED]:
    'Google sign-in could not be completed. Please try again.',
};

export class LoginService {
  static async getAppName(appId: string): Promise<string> {
    const app = await OauthAppClient.getAppById(appId);

    return app?.name ?? UNKNOWN_APP_NAME;
  }

  static getErrorMessage(error: unknown): string {
    if (!(error instanceof BackendError) || error.statusCode >= 500) {
      return GENERIC_LOGIN_ERROR;
    }

    const knownMessage = error.errorCode ? LOGIN_ERRORS[error.errorCode] : undefined;

    if (knownMessage) {
      return knownMessage;
    }
    return error.statusCode === 422 ? error.errorMessage : 'Email or password is incorrect.';
  }

  static async getLoginPage(
    request: TOauthRequest,
    errorMessage?: string,
    email?: string
  ): Promise<string> {
    return LoginPage.render({
      appName: await LoginService.getAppName(request.appId),
      csrfToken: AuthorizationRequestHelper.getCsrfToken(request.id),
      isGoogleEnabled: config.google.isEnabled,
      email,
      errorMessage,
    });
  }

  static async completeLogin(request: TOauthRequest, tokens: TMemberTokens): Promise<void> {
    const member = await MemberClient.getMe(tokens.accessToken);

    await OauthRequestClient.updateMember(request.id, {
      memberId: member.id,
      memberEmail: member.email,
      memberTokens: tokens,
    });
  }
}
