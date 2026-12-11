import type { Request, Response } from 'express';

import { GoogleClient } from '../../clients/google-client.js';
import { OauthRequestClient } from '../../clients/oauth-request-client.js';
import { config } from '../../utils/config.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';
import { PageError } from '../../utils/oauth/page-helper.js';

const getGoogleHandler = async (req: Request, res: Response): Promise<void> => {
  if (!config.google.isEnabled) {
    throw new PageError(404, 'Google sign-in is not available.');
  }

  const request = await AuthorizationRequestHelper.getPendingRequest(req);
  const codeVerifier = HashingHelper.generateToken();

  await OauthRequestClient.updateGoogleCodeVerifier(request.id, codeVerifier);

  res.redirect(
    GoogleClient.getAuthorizationUrl(HashingHelper.sign('google', request.id), codeVerifier)
  );
};

export default getGoogleHandler;
