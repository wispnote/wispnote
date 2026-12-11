import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthAppClient } from '../../clients/oauth-app-client.js';
import { OauthError } from '../../models/error-model.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { RedirectHelper } from '../../utils/redirect-helper.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

const postRegisterSchema = z.object({
  redirect_uris: z.array(z.string()).min(1).max(10),
  client_name: z.string().trim().max(120).optional(),
});

const postRegisterHandler = async (req: Request, res: Response): Promise<void> => {
  const body = ValidationHelper.parseOauth(postRegisterSchema, req.body);

  if (
    !body.redirect_uris.every((redirectUri) => RedirectHelper.isAllowedRedirectUri(redirectUri))
  ) {
    throw new OauthError(
      400,
      'invalid_redirect_uri',
      'Redirect URIs must use https, or http on localhost.'
    );
  }

  const app = {
    id: HashingHelper.generateToken(),
    name: body.client_name || undefined,
    redirectUris: body.redirect_uris,
  };

  await OauthAppClient.createApp(app);

  res.status(201).json({
    client_id: app.id,
    client_id_issued_at: Math.floor(Date.now() / 1000),
    client_name: app.name,
    redirect_uris: app.redirectUris,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  });
};

export default postRegisterHandler;
