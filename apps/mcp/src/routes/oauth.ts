import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';

import getAuthorizeHandler from '../controllers/oauth/get-authorize-handler.js';
import getConsentHandler from '../controllers/oauth/get-consent-handler.js';
import getGoogleCallbackHandler from '../controllers/oauth/get-google-callback-handler.js';
import getGoogleHandler from '../controllers/oauth/get-google-handler.js';
import postConsentHandler from '../controllers/oauth/post-consent-handler.js';
import postLoginHandler from '../controllers/oauth/post-login-handler.js';
import postRegisterHandler from '../controllers/oauth/post-register-handler.js';
import postRevokeHandler from '../controllers/oauth/post-revoke-handler.js';
import postTokenHandler from '../controllers/oauth/post-token-handler.js';
import { OauthHelper } from '../utils/oauth/oauth-helper.js';
import { PageHelper } from '../utils/oauth/page-helper.js';

const loginRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: PageHelper.rateLimitHandler,
});

const apiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: OauthHelper.rateLimitHandler,
});

const oauthRouter = express.Router();

oauthRouter.use(express.urlencoded({ extended: false }));

oauthRouter.options(['/register', '/token', '/revoke'], cors());
oauthRouter.post('/register', cors(), apiRateLimit, postRegisterHandler);
oauthRouter.post('/token', cors(), apiRateLimit, postTokenHandler);
oauthRouter.post('/revoke', cors(), apiRateLimit, postRevokeHandler);

oauthRouter.get('/authorize', getAuthorizeHandler);
oauthRouter.post('/login', loginRateLimit, postLoginHandler);
oauthRouter.get('/google', getGoogleHandler);
oauthRouter.get('/google/callback', getGoogleCallbackHandler);
oauthRouter.get('/consent', getConsentHandler);
oauthRouter.post('/consent', postConsentHandler);

export default oauthRouter;
