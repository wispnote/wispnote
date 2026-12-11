import type { Request, Response } from 'express';

import { AuthorizationService } from '../../services/authorization-service.js';
import { AuthorizationRequestHelper } from '../../utils/authorization-request-helper.js';

const getGoogleHandler = async (req: Request, res: Response): Promise<void> => {
  const request = await AuthorizationService.getPendingRequest(
    AuthorizationRequestHelper.getRequestId(req)
  );
  const googleLoginUrl = await AuthorizationService.getGoogleLoginUrl(request);

  res.redirect(googleLoginUrl);
};

export default getGoogleHandler;
