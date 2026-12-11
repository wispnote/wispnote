import type { Request, Response } from 'express';

import { ConsentHelper } from '../../utils/oauth/consent-helper.js';
import { AuthorizationRequestHelper } from '../../utils/oauth/authorization-request-helper.js';
import { PageHelper } from '../../utils/oauth/page-helper.js';

const getConsentHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationRequestHelper.getPendingRequest(req);

  if (!request.memberId) {
    throw PageHelper.expiredPage();
  }

  await ConsentHelper.sendConsentPage(res, request);
};

export default getConsentHandler;
