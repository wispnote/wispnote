import type { Request, Response } from 'express';
import { z } from 'zod';

import { AuthorizationService } from '../../services/authorization-service.js';
import { LoginService } from '../../services/login-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';
import { PageHelper } from '../../utils/page-helper.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

const getAuthorizeSchema = z.object({
  client_id: z.string().optional(),
  redirect_uri: z.string().optional(),
  response_type: z.string().optional(),
  code_challenge: z.string().optional(),
  code_challenge_method: z.string().optional(),
  state: z.string().max(1000).optional(),
  scope: z.string().optional(),
  resource: z.string().optional(),
});

const getAuthorizeHandler = async (req: Request, res: Response): Promise<void> => {
  const query = ValidationHelper.parsePage(
    getAuthorizeSchema,
    req.query,
    'The connection request is not valid.'
  );

  const request = await AuthorizationService.createRequest({
    appId: query.client_id,
    redirectUri: query.redirect_uri,
    responseType: query.response_type,
    codeChallenge: query.code_challenge,
    codeChallengeMethod: query.code_challenge_method,
    state: query.state,
    scope: query.scope,
    resource: query.resource,
  });

  AuthorizationRequestHelper.setRequestCookie(res, request.id);
  PageHelper.sendPage(res, await LoginService.getLoginPage(request));
};

export default getAuthorizeHandler;
