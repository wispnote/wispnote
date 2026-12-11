import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthCodeClient } from '../../clients/oauth-code-client.js';
import { OauthGrantClient } from '../../clients/oauth-grant-client.js';
import { OauthRequestClient } from '../../clients/oauth-request-client.js';
import { config } from '../../utils/config.js';
import { ConsentHelper } from '../../utils/oauth/consent-helper.js';
import { EncryptionHelper } from '../../utils/encryption-helper.js';
import { HashingHelper } from '../../utils/hashing-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';
import { PageHelper } from '../../utils/oauth/page-helper.js';
import { RedirectHelper } from '../../utils/oauth/redirect-helper.js';

const postConsentSchema = z.object({
  decision: z.enum(['approve', 'deny']),
  scope: z.union([z.string(), z.array(z.string())]).optional(),
});

const postConsentHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationRequestHelper.getPendingRequest(req);
  AuthorizationRequestHelper.assertCsrfToken(request, req.body?.csrf_token);

  if (!request.memberId || !request.memberTokens) {
    throw PageHelper.expiredPage();
  }

  const parsed = postConsentSchema.safeParse(req.body);

  if (!parsed.success) {
    throw PageHelper.expiredPage();
  }
  if (parsed.data.decision === 'deny') {
    await OauthRequestClient.deleteRequest(request.id);
    AuthorizationRequestHelper.clearRequestCookie(res);
    res.redirect(303, RedirectHelper.getAppRedirectUrl(request, { error: 'access_denied' }));
    return;
  }

  const chosenScopes = [parsed.data.scope ?? []].flat();
  const scopes = request.scopes.filter((scope) => chosenScopes.includes(scope));

  if (scopes.length === 0) {
    await ConsentHelper.sendConsentPage(res, request, 'Choose at least one permission.');
    return;
  }

  const grantId = crypto.randomUUID();
  const memberTokens = EncryptionHelper.decryptMemberTokens(request.memberTokens, request.id);
  const code = HashingHelper.generateToken();

  await OauthGrantClient.createGrant({
    id: grantId,
    memberId: request.memberId,
    appId: request.appId,
    scopes,
    memberTokens: EncryptionHelper.encryptMemberTokens(memberTokens, grantId),
  });
  await OauthCodeClient.createCode(
    HashingHelper.hashToken(code),
    {
      grantId,
      redirectUri: request.redirectUri,
      codeChallenge: request.codeChallenge,
      resource: request.resource,
    },
    config.oauth.codeTtlSeconds
  );
  await OauthRequestClient.deleteRequest(request.id);

  AuthorizationRequestHelper.clearRequestCookie(res);
  res.redirect(303, RedirectHelper.getAppRedirectUrl(request, { code }));
};

export default postConsentHandler;
