import type { Request, Response } from 'express';
import { z } from 'zod';

import { MemberClient } from '../../clients/member-client.js';
import type { TMemberTokens } from '../../models/member-model.js';
import { AuthorizationService } from '../../services/authorization-service.js';
import { LoginService } from '../../services/login-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';
import { PageHelper } from '../../utils/page-helper.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

const csrfSchema = z.object({
  csrf_token: z.string(),
});

const postLoginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(320),
  password: z.string().min(1).max(200),
});

const postLoginHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationService.getPendingRequest(
    AuthorizationRequestHelper.getRequestId(req)
  );
  const { csrf_token: csrfToken } = ValidationHelper.parsePage(csrfSchema, req.body);

  AuthorizationRequestHelper.assertCsrfToken(request.id, csrfToken);

  const parsed = postLoginSchema.safeParse(req.body);

  if (!parsed.success) {
    const page = await LoginService.getLoginPage(request, 'Enter your email and password.');
    PageHelper.sendPage(res, page, 422);
    return;
  }

  let tokens: TMemberTokens;

  try {
    tokens = await MemberClient.login(parsed.data.email, parsed.data.password);
  } catch (error) {
    const page = await LoginService.getLoginPage(
      request,
      LoginService.getErrorMessage(error),
      parsed.data.email
    );
    PageHelper.sendPage(res, page, 422);
    return;
  }

  await LoginService.completeLogin(request, tokens);
  res.redirect(303, '/oauth/consent');
};

export default postLoginHandler;
