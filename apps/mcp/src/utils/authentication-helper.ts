import type { AuthInfo } from '@modelcontextprotocol/server';
import type { NextFunction, Request, Response } from 'express';

import { ToolScope, type TToolContext } from '../models/tool-model.js';
import { config } from './config.js';

const DEV_CLIENT_ID = 'dev';

export function isAuth(req: Request, res: Response, next: NextFunction): void {
  if (!config.devMemberAccessToken) {
    res.status(401).json({
      error: 'invalid_token',
      error_description: 'DEV_MEMBER_ACCESS_TOKEN is not set.',
    });
    return;
  }

  req.auth = {
    token: config.devMemberAccessToken,
    clientId: DEV_CLIENT_ID,
    scopes: Object.values(ToolScope),
    extra: { memberAccessToken: config.devMemberAccessToken },
  };
  next();
}

export function getToolContext(authInfo?: AuthInfo): TToolContext {
  const memberAccessToken = authInfo?.extra?.memberAccessToken;

  if (!authInfo || typeof memberAccessToken !== 'string') {
    throw new Error('The request has no member token.');
  }

  return {
    clientId: authInfo.clientId,
    scopes: Object.values(ToolScope).filter((scope) => authInfo.scopes.includes(scope)),
    memberAccessToken,
  };
}
