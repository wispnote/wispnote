import type { Request, Response } from 'express';
import { z } from 'zod';

import { GoogleClient } from '../../clients/google-client.js';
import { MemberClient } from '../../clients/member-client.js';
import type { TMemberTokens } from '../../models/member-model.js';
import { AuthorizationService } from '../../services/authorization-service.js';
import { LoginService } from '../../services/login-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';
import { PageHelper } from '../../utils/page-helper.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

const getGoogleCallbackSchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
});

const getGoogleCallbackHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationService.getPendingRequest(
    AuthorizationRequestHelper.getRequestId(req)
  );
  const query = ValidationHelper.parsePage(getGoogleCallbackSchema, req.query);

  AuthorizationService.assertGoogleState(request, query.state);

  if (!query.code || !request.googleCodeVerifier) {
    const page = await LoginService.getLoginPage(request, 'Google sign-in was cancelled.');
    PageHelper.sendPage(res, page, 422);
    return;
  }

  let tokens: TMemberTokens;

  try {
    const idToken = await GoogleClient.getIdToken(query.code, request.googleCodeVerifier);
    tokens = await MemberClient.loginWithGoogleIdToken(idToken);
  } catch (error) {
    const page = await LoginService.getLoginPage(request, LoginService.getErrorMessage(error));
    PageHelper.sendPage(res, page, 422);
    return;
  }

  await LoginService.completeLogin(request, tokens);
  res.redirect(303, '/oauth/consent');
};

export default getGoogleCallbackHandler;
