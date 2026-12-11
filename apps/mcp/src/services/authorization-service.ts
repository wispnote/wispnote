import crypto from 'node:crypto';

import { DatabaseClient } from '../clients/database-client.js';
import { GoogleClient } from '../clients/google-client.js';
import { OauthAppClient } from '../clients/oauth-app-client.js';
import { OauthCodeClient } from '../clients/oauth-code-client.js';
import { OauthGrantClient } from '../clients/oauth-grant-client.js';
import { OauthRequestClient } from '../clients/oauth-request-client.js';
import { AppRedirectError, PageError } from '../models/error-model.js';
import type { TAuthorizationParams, TOauthRequest } from '../models/oauth-model.js';
import { SUPPORTED_SCOPES, ToolScope } from '../models/tool-model.js';
import { ConsentPage } from '../pages/consent-page.js';
import { AuthorizationRequestHelper } from '../utils/authorization-request-helper.js';
import { config } from '../utils/config.js';
import { HashingHelper } from '../utils/hashing-helper.js';
import { RedirectHelper } from '../utils/redirect-helper.js';
import { LoginService } from './login-service.js';

const GOOGLE_STATE_PURPOSE = 'google';

export class AuthorizationService {
  static async createRequest(params: TAuthorizationParams): Promise<TOauthRequest> {
    const app = params.appId ? await OauthAppClient.getAppById(params.appId) : undefined;

    if (!app) {
      throw new PageError(400, 'This app is not registered with WispNote. Connect it again.');
    }
    if (
      !params.redirectUri ||
      !RedirectHelper.isRegisteredRedirectUri(params.redirectUri, app.redirectUris)
    ) {
      throw new PageError(400, 'The address this app wants to return to is not registered.');
    }

    const requestedScopes = (params.scope ?? '').split(' ').filter(Boolean);
    const scopes = requestedScopes.length
      ? SUPPORTED_SCOPES.filter((scope) => requestedScopes.includes(scope))
      : [ToolScope.NOTES_READ];

    const request: TOauthRequest = {
      id: crypto.randomUUID(),
      appId: app.id,
      redirectUri: params.redirectUri,
      codeChallenge: params.codeChallenge ?? '',
      scopes,
      state: params.state,
      resource: params.resource,
    };

    if (params.responseType !== 'code') {
      throw AuthorizationService.redirectError(request, { error: 'unsupported_response_type' });
    }
    if (!params.codeChallenge || params.codeChallengeMethod !== 'S256') {
      throw AuthorizationService.redirectError(request, {
        error: 'invalid_request',
        error_description: 'PKCE with S256 is required.',
      });
    }
    if (params.resource && !RedirectHelper.isMcpResource(params.resource)) {
      throw AuthorizationService.redirectError(request, { error: 'invalid_target' });
    }
    if (scopes.length === 0) {
      throw AuthorizationService.redirectError(request, { error: 'invalid_scope' });
    }

    await OauthRequestClient.deleteExpiredRequests();
    await OauthRequestClient.createRequest(request, config.oauth.requestTtlSeconds);

    return request;
  }

  static async getPendingRequest(requestId: string): Promise<TOauthRequest> {
    const request = await OauthRequestClient.getActiveRequestById(requestId);

    if (!request) {
      throw PageError.expired();
    }

    return request;
  }

  static async getGoogleLoginUrl(request: TOauthRequest): Promise<string> {
    if (!config.google.isEnabled) {
      throw new PageError(404, 'Google sign-in is not available.');
    }

    const codeVerifier = HashingHelper.generateToken();

    await OauthRequestClient.updateGoogleCodeVerifier(request.id, codeVerifier);

    return GoogleClient.getAuthorizationUrl(
      HashingHelper.sign(GOOGLE_STATE_PURPOSE, request.id),
      codeVerifier
    );
  }

  static assertGoogleState(request: TOauthRequest, state?: string): void {
    if (
      !state ||
      !HashingHelper.isEqual(state, HashingHelper.sign(GOOGLE_STATE_PURPOSE, request.id))
    ) {
      throw PageError.expired();
    }
  }

  static async getConsentPage(request: TOauthRequest, errorMessage?: string): Promise<string> {
    if (!request.memberId) {
      throw PageError.expired();
    }

    return ConsentPage.render({
      appName: await LoginService.getAppName(request.appId),
      redirectHost: new URL(request.redirectUri).host,
      memberEmail: request.memberEmail ?? '',
      scopes: request.scopes,
      csrfToken: AuthorizationRequestHelper.getCsrfToken(request.id),
      errorMessage,
    });
  }

  static async approveRequest(request: TOauthRequest, scopes: ToolScope[]): Promise<string> {
    const { memberId, memberTokens } = request;

    if (!memberId || !memberTokens) {
      throw PageError.expired();
    }

    const grantId = crypto.randomUUID();
    const code = HashingHelper.generateToken();

    await DatabaseClient.withTransaction(async (transaction) => {
      await OauthGrantClient.createGrant(
        { id: grantId, memberId, appId: request.appId, scopes, memberTokens },
        transaction
      );
      await OauthCodeClient.createCode(
        {
          codeHash: HashingHelper.hashToken(code),
          grantId,
          redirectUri: request.redirectUri,
          codeChallenge: request.codeChallenge,
          resource: request.resource,
          ttlSeconds: config.oauth.codeTtlSeconds,
        },
        transaction
      );
      await OauthRequestClient.deleteRequest(request.id, transaction);
    });

    return RedirectHelper.getAppRedirectUrl(request, { code });
  }

  static async denyRequest(request: TOauthRequest): Promise<string> {
    await OauthRequestClient.deleteRequest(request.id);

    return RedirectHelper.getAppRedirectUrl(request, { error: 'access_denied' });
  }

  private static redirectError(
    request: TOauthRequest,
    params: Record<string, string>
  ): AppRedirectError {
    return new AppRedirectError(RedirectHelper.getAppRedirectUrl(request, params));
  }
}
