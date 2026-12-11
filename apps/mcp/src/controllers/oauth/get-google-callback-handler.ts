import type { Request, Response } from 'express';
import { z } from 'zod';

import { GoogleClient } from '../../clients/google-client.js';
import { MemberClient } from '../../clients/member-client.js';
import type { TMemberTokens } from '../../models/member-model.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { LoginHelper } from '../../utils/oauth/login-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';
import { PageHelper } from '../../utils/oauth/page-helper.js';

const getGoogleCallbackSchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
});

const getGoogleCallbackHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationRequestHelper.getPendingRequest(req);
  const query = getGoogleCallbackSchema.parse(req.query);

  if (
    !query.state ||
    !HashingHelper.isEqual(query.state, HashingHelper.sign('google', request.id))
  ) {
    throw PageHelper.expiredPage();
  }
  if (!query.code || !request.googleCodeVerifier) {
    await LoginHelper.sendLoginPage(res, request, 'Google sign-in was cancelled.');
    return;
  }

  let tokens: TMemberTokens;

  try {
    const idToken = await GoogleClient.getIdToken(query.code, request.googleCodeVerifier);
    tokens = await MemberClient.loginWithGoogleIdToken(idToken);
  } catch (error) {
    await LoginHelper.sendLoginPage(res, request, LoginHelper.getErrorMessage(error));
    return;
  }

  await LoginHelper.completeLogin(res, request, tokens);
};

export default getGoogleCallbackHandler;
