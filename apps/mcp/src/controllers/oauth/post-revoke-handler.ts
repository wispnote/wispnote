import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthGrantClient } from '../../clients/oauth-grant-client.js';
import { OauthTokenClient } from '../../clients/oauth-token-client.js';
import { OauthTokenKind } from '../../models/oauth-model.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { OauthHelper } from '../../utils/oauth/oauth-helper.js';

const postRevokeSchema = z.object({
  token: z.string().min(1),
});

const postRevokeHandler = async (req: Request, res: Response): Promise<void> => {
  const body = OauthHelper.parseBody(postRevokeSchema, req.body);
  const tokenHash = HashingHelper.hashToken(body.token);
  const token = await OauthTokenClient.getTokenByHash(tokenHash);

  if (token?.kind === OauthTokenKind.REFRESH) {
    await OauthGrantClient.revokeGrant(token.grantId);
  } else if (token) {
    await OauthTokenClient.revokeToken(tokenHash);
  }

  res.status(200).json({});
};

export default postRevokeHandler;
