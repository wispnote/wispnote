import { requireBearerAuth } from '@modelcontextprotocol/express';
import {
  getOAuthProtectedResourceMetadataUrl,
  OAuthError,
  OAuthErrorCode,
} from '@modelcontextprotocol/server';
import type { AuthInfo, OAuthTokenVerifier } from '@modelcontextprotocol/server';
import type { NextFunction, Request, Response } from 'express';

import { OauthTokenClient } from '../clients/oauth-token-client.js';
import { SUPPORTED_SCOPES, type TToolContext } from '../models/tool-model.js';
import { config } from './config.js';
import { HashingHelper } from './hashing-helper.js';
import { MemberSessionExpiredError, MemberSessionHelper } from './member-session-helper.js';

const RESOURCE_METADATA_URL = getOAuthProtectedResourceMetadataUrl(new URL(config.mcpUrl));

const tokenVerifier: OAuthTokenVerifier = {
  async verifyAccessToken(token: string): Promise<AuthInfo> {
    const access = await OauthTokenClient.getAccessByTokenHash(HashingHelper.hashToken(token));

    if (!access) {
      throw new OAuthError(OAuthErrorCode.InvalidToken, 'The access token is not valid.');
    }

    return {
      token,
      clientId: access.appId,
      scopes: access.scopes,
      expiresAt: Math.floor(access.expiresAt.getTime() / 1000),
      resource: new URL(config.mcpUrl),
      extra: { grantId: access.grantId },
    };
  },
};

export const isAuth = requireBearerAuth({
  verifier: tokenVerifier,
  resourceMetadataUrl: RESOURCE_METADATA_URL,
  expectedResource: new URL(config.mcpUrl),
});

export async function loadMemberSession(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const grantId = req.auth?.extra?.grantId;

  try {
    const memberAccessToken = await MemberSessionHelper.getAccessToken(String(grantId));
    req.auth = { ...req.auth!, extra: { ...req.auth?.extra, memberAccessToken } };
    next();
  } catch (error) {
    if (!(error instanceof MemberSessionExpiredError)) {
      throw error;
    }

    res
      .status(401)
      .set(
        'WWW-Authenticate',
        `Bearer error="invalid_token", error_description="${error.message}", resource_metadata="${RESOURCE_METADATA_URL}"`
      )
      .json({ error: 'invalid_token', error_description: error.message });
  }
}

export function getToolContext(authInfo?: AuthInfo): TToolContext {
  const memberAccessToken = authInfo?.extra?.memberAccessToken;

  if (!authInfo || typeof memberAccessToken !== 'string') {
    throw new Error('The request is not authenticated.');
  }

  return {
    appId: authInfo.clientId,
    scopes: SUPPORTED_SCOPES.filter((scope) => authInfo.scopes.includes(scope)),
    memberAccessToken,
  };
}
