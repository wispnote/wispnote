import type { Request, Response } from 'express';
import { z } from 'zod';

import { MemberClient } from '../../clients/member-client.js';
import type { TMemberTokens } from '../../models/member-model.js';
import { LoginHelper } from '../../utils/oauth/login-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';

const postLoginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(320),
  password: z.string().min(1).max(200),
});

const postLoginHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationRequestHelper.getPendingRequest(req);
  AuthorizationRequestHelper.assertCsrfToken(request, req.body?.csrf_token);

  const parsed = postLoginSchema.safeParse(req.body);

  if (!parsed.success) {
    await LoginHelper.sendLoginPage(res, request, 'Enter your email and password.');
    return;
  }

  let tokens: TMemberTokens;

  try {
    tokens = await MemberClient.login(parsed.data.email, parsed.data.password);
  } catch (error) {
    await LoginHelper.sendLoginPage(
      res,
      request,
      LoginHelper.getErrorMessage(error),
      parsed.data.email
    );
    return;
  }

  await LoginHelper.completeLogin(res, request, tokens);
};

export default postLoginHandler;
