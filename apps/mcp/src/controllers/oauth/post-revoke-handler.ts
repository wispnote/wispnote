import type { Request, Response } from 'express';
import { z } from 'zod';

import { OauthTokenService } from '../../services/oauth-token-service.js';
import { ValidationHelper } from '../../utils/validation-helper.js';

const postRevokeSchema = z.object({
  token: z.string().min(1),
});

const postRevokeHandler = async (req: Request, res: Response): Promise<void> => {
  const body = ValidationHelper.parseOauth(postRevokeSchema, req.body);

  await OauthTokenService.revokeToken(body.token);

  res.status(200).json({});
};

export default postRevokeHandler;
