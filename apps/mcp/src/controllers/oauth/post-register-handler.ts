import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthAppClient } from '../../clients/oauth-app-client.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { OauthError, OauthHelper } from '../../utils/oauth/oauth-helper.js';
import { RedirectHelper } from '../../utils/oauth/redirect-helper.js';

const postRegisterSchema = z.object({
  redirect_uris: z.array(z.string()).min(1).max(10),
  client_name: z.string().trim().max(120).optional(),
});

const postRegisterHandler = async (req: Request, res: Response): Promise<void> => {
  const body = OauthHelper.parseBody(postRegisterSchema, req.body);

  if (
    !body.redirect_uris.every((redirectUri) => RedirectHelper.isAllowedRedirectUri(redirectUri))
  ) {
    throw new OauthError(
      400,
      'invalid_redirect_uri',
      'Redirect URIs must use https, or http on localhost.'
    );
  }

  const app = await OauthAppClient.createApp(
    HashingHelper.generateToken(),
    body.client_name || undefined,
    body.redirect_uris
  );

  res.status(201).json({
    client_id: app.id,
    client_id_issued_at: Math.floor(app.createdAt.getTime() / 1000),
    client_name: app.name,
    redirect_uris: app.redirectUris,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  });
};

export default postRegisterHandler;
