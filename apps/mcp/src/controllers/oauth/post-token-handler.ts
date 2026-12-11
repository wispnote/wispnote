import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthError } from '../../models/error-model.js';
import { OauthTokenService } from '../../services/oauth-token-service.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

enum GrantType {
  AUTHORIZATION_CODE = 'authorization_code',
  REFRESH_TOKEN = 'refresh_token',
}

const grantTypeSchema = z.object({
  grant_type: z.string().optional(),
});

const authorizationCodeSchema = z.object({
  client_id: z.string().min(1),
  code: z.string().min(1),
  code_verifier: z.string().min(43).max(128),
  redirect_uri: z.string().optional(),
  resource: z.string().optional(),
});

const refreshTokenSchema = z.object({
  client_id: z.string().min(1),
  refresh_token: z.string().min(1),
});

const postTokenHandler = async (req: Request, res: Response): Promise<void> => {
  const { grant_type: grantType } = ValidationHelper.parseOauth(grantTypeSchema, req.body);

  if (grantType === GrantType.AUTHORIZATION_CODE) {
    const body = ValidationHelper.parseOauth(authorizationCodeSchema, req.body);
    const tokens = await OauthTokenService.exchangeAuthorizationCode({
      appId: body.client_id,
      code: body.code,
      codeVerifier: body.code_verifier,
      redirectUri: body.redirect_uri,
      resource: body.resource,
    });

    res.status(200).set({ 'Cache-Control': 'no-store', Pragma: 'no-cache' }).json(tokens);
    return;
  }
  if (grantType === GrantType.REFRESH_TOKEN) {
    const body = ValidationHelper.parseOauth(refreshTokenSchema, req.body);
    const tokens = await OauthTokenService.exchangeRefreshToken({
      appId: body.client_id,
      refreshToken: body.refresh_token,
    });

    res.status(200).set({ 'Cache-Control': 'no-store', Pragma: 'no-cache' }).json(tokens);
    return;
  }

  throw new OauthError(400, 'unsupported_grant_type', 'This grant type is not supported.');
};

export default postTokenHandler;
