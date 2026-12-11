import type { Request, Response } from 'express';

import { AuthorizationService } from '../../services/authorization-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';
import { PageHelper } from '../../utils/page-helper.js';

const getConsentHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationService.getPendingRequest(
    AuthorizationRequestHelper.getRequestId(req)
  );
  const page = await AuthorizationService.getConsentPage(request);

  PageHelper.sendPage(res, page, 200, new URL(request.redirectUri).origin);
};

export default getConsentHandler;
