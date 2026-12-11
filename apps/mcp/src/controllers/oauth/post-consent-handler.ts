import type { Request, Response } from 'express';
import { z } from 'zod';

import { AuthorizationService } from '../../services/authorization-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';
import { PageHelper } from '../../utils/page-helper.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

enum ConsentDecision {
  APPROVE = 'approve',
  DENY = 'deny',
}

const postConsentSchema = z.object({
  csrf_token: z.string(),
  decision: z.enum(ConsentDecision),
  scope: z.union([z.string(), z.array(z.string())]).optional(),
});

const postConsentHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationService.getPendingRequest(
    AuthorizationRequestHelper.getRequestId(req)
  );
  const body = ValidationHelper.parsePage(postConsentSchema, req.body);

  AuthorizationRequestHelper.assertCsrfToken(request.id, body.csrf_token);

  if (body.decision === ConsentDecision.DENY) {
    const redirectUrl = await AuthorizationService.denyRequest(request);

    AuthorizationRequestHelper.clearRequestCookie(res);
    res.redirect(303, redirectUrl);
    return;
  }

  const chosenScopes = [body.scope ?? []].flat();
  const scopes = request.scopes.filter((scope) => chosenScopes.includes(scope));

  if (scopes.length === 0) {
    const page = await AuthorizationService.getConsentPage(
      request,
      'Choose at least one permission.'
    );
    PageHelper.sendPage(res, page, 422, new URL(request.redirectUri).origin);
    return;
  }

  const redirectUrl = await AuthorizationService.approveRequest(request, scopes);

  AuthorizationRequestHelper.clearRequestCookie(res);
  res.redirect(303, redirectUrl);
};

export default postConsentHandler;
