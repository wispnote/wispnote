import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthCodeClient } from '../../clients/oauth-code-client.js';
import { OauthGrantClient } from '../../clients/oauth-grant-client.js';
import { OauthTokenClient } from '../../clients/oauth-token-client.js';
import type { TOauthTokenResponse } from '../../models/oauth-model.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { OauthTokenHelper } from '../../utils/oauth/oauth-token-helper.js';
import { OauthError, OauthHelper } from '../../utils/oauth/oauth-helper.js';
import { RedirectHelper } from '../../utils/oauth/redirect-helper.js';

const authorizationCodeSchema = z.object({
  grant_type: z.literal('authorization_code'),
  client_id: z.string().min(1),
  code: z.string().min(1),
  code_verifier: z.string().min(43).max(128),
  redirect_uri: z.string().optional(),
  resource: z.string().optional(),
});

const refreshTokenSchema = z.object({
  grant_type: z.literal('refresh_token'),
  client_id: z.string().min(1),
  refresh_token: z.string().min(1),
});

type TAuthorizationCodeBody = z.infer<typeof authorizationCodeSchema>;
type TRefreshTokenBody = z.infer<typeof refreshTokenSchema>;

async function exchangeAuthorizationCode(
  body: TAuthorizationCodeBody
): Promise<TOauthTokenResponse> {
  const codeHash = HashingHelper.hashToken(body.code);
  const code = await OauthCodeClient.useCode(codeHash);

  if (!code) {
    const reusedGrantId = await OauthCodeClient.getGrantIdByCode(codeHash);
    if (reusedGrantId) {
      await OauthGrantClient.revokeGrant(reusedGrantId);
    }
    throw OauthHelper.invalidGrant('The authorization code is not valid.');
  }

  const grant = await OauthGrantClient.getActiveGrantById(code.grantId);

  if (!grant || grant.appId !== body.client_id || code.expiresAt.getTime() <= Date.now()) {
    throw OauthHelper.invalidGrant('The authorization code is not valid.');
  }
  if (body.redirect_uri !== undefined && body.redirect_uri !== code.redirectUri) {
    throw OauthHelper.invalidGrant('The redirect URI does not match.');
  }
  if (
    !HashingHelper.isEqual(HashingHelper.getCodeChallenge(body.code_verifier), code.codeChallenge)
  ) {
    throw OauthHelper.invalidGrant('The code verifier does not match.');
  }
  if (body.resource && !RedirectHelper.isMcpResource(body.resource)) {
    throw new OauthError(400, 'invalid_target', 'The resource is not this server.');
  }

  return OauthTokenHelper.issueTokens(grant);
}

async function exchangeRefreshToken(body: TRefreshTokenBody): Promise<TOauthTokenResponse> {
  const grantId = await OauthTokenClient.useRefreshToken(
    HashingHelper.hashToken(body.refresh_token)
  );
  const grant = grantId ? await OauthGrantClient.getActiveGrantById(grantId) : undefined;

  if (!grant || grant.appId !== body.client_id) {
    throw OauthHelper.invalidGrant('The refresh token is not valid.');
  }

  return OauthTokenHelper.issueTokens(grant);
}

const postTokenHandler = async (req: Request, res: Response): Promise<void> => {
  const grantType: unknown = req.body?.grant_type;
  let tokens: TOauthTokenResponse;

  if (grantType === 'authorization_code') {
    tokens = await exchangeAuthorizationCode(
      OauthHelper.parseBody(authorizationCodeSchema, req.body)
    );
  } else if (grantType === 'refresh_token') {
    tokens = await exchangeRefreshToken(OauthHelper.parseBody(refreshTokenSchema, req.body));
  } else {
    throw new OauthError(400, 'unsupported_grant_type', 'This grant type is not supported.');
  }

  res.status(200).set({ 'Cache-Control': 'no-store', Pragma: 'no-cache' }).json(tokens);
};

export default postTokenHandler;
