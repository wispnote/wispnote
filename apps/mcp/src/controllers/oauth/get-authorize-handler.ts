import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthAppClient } from '../../clients/oauth-app-client.js';
import { OauthRequestClient } from '../../clients/oauth-request-client.js';
import type { TOauthRequest } from '../../models/oauth-model.js';
import { SUPPORTED_SCOPES, ToolScope } from '../../models/tool-model.js';
import { config } from '../../utils/config.js';
import { LoginHelper } from '../../utils/oauth/login-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';
import { PageError } from '../../utils/oauth/page-helper.js';
import { RedirectHelper } from '../../utils/oauth/redirect-helper.js';

const getAuthorizeSchema = z.object({
  client_id: z.string().optional(),
  redirect_uri: z.string().optional(),
  response_type: z.string().optional(),
  code_challenge: z.string().optional(),
  code_challenge_method: z.string().optional(),
  state: z.string().max(1000).optional(),
  scope: z.string().optional(),
  resource: z.string().optional(),
});

const getAuthorizeHandler = async (req: Request, res: Response): Promise<void> => {
  const parsed = getAuthorizeSchema.safeParse(req.query);

  if (!parsed.success) {
    throw new PageError(400, 'The connection request is not valid.');
  }

  const query = parsed.data;
  const app = query.client_id ? await OauthAppClient.getAppById(query.client_id) : undefined;

  if (!app) {
    throw new PageError(400, 'This app is not registered with WispNote. Connect it again.');
  }
  if (
    !query.redirect_uri ||
    !RedirectHelper.isRegisteredRedirectUri(query.redirect_uri, app.redirectUris)
  ) {
    throw new PageError(400, 'The address this app wants to return to is not registered.');
  }

  const requestedScopes = (query.scope ?? '').split(' ').filter(Boolean);
  const scopes = requestedScopes.length
    ? SUPPORTED_SCOPES.filter((scope) => requestedScopes.includes(scope))
    : [ToolScope.NOTES_READ];

  const request: TOauthRequest = {
    id: crypto.randomUUID(),
    appId: app.id,
    redirectUri: query.redirect_uri,
    codeChallenge: query.code_challenge ?? '',
    scopes,
    state: query.state,
    resource: query.resource,
  };

  if (query.response_type !== 'code') {
    res.redirect(RedirectHelper.getAppRedirectUrl(request, { error: 'unsupported_response_type' }));
    return;
  }
  if (!query.code_challenge || query.code_challenge_method !== 'S256') {
    res.redirect(
      RedirectHelper.getAppRedirectUrl(request, {
        error: 'invalid_request',
        error_description: 'PKCE with S256 is required.',
      })
    );
    return;
  }
  if (query.resource && !RedirectHelper.isMcpResource(query.resource)) {
    res.redirect(RedirectHelper.getAppRedirectUrl(request, { error: 'invalid_target' }));
    return;
  }
  if (scopes.length === 0) {
    res.redirect(RedirectHelper.getAppRedirectUrl(request, { error: 'invalid_scope' }));
    return;
  }

  await OauthRequestClient.deleteExpiredRequests();
  await OauthRequestClient.createRequest(request, config.oauth.requestTtlSeconds);

  AuthorizationRequestHelper.setRequestCookie(res, request.id);
  await LoginHelper.sendLoginPage(res, request);
};

export default getAuthorizeHandler;
