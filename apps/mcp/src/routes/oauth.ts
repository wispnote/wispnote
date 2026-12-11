import cors from 'cors';
import express from 'express';

import getAuthorizeHandler from '../controllers/oauth/get-authorize-handler.js';
import getConsentHandler from '../controllers/oauth/get-consent-handler.js';
import getGoogleCallbackHandler from '../controllers/oauth/get-google-callback-handler.js';
import getGoogleHandler from '../controllers/oauth/get-google-handler.js';
import postConsentHandler from '../controllers/oauth/post-consent-handler.js';
import postLoginHandler from '../controllers/oauth/post-login-handler.js';
import postRegisterHandler from '../controllers/oauth/post-register-handler.js';
import postRevokeHandler from '../controllers/oauth/post-revoke-handler.js';
import postTokenHandler from '../controllers/oauth/post-token-handler.js';
import { RateLimitMiddleware } from '../middlewares/rate-limit-middleware.js';

const oauthRouter = express.Router();

oauthRouter.use(express.urlencoded({ extended: false }));

oauthRouter.options(['/register', '/token', '/revoke'], cors());
oauthRouter.post('/register', cors(), RateLimitMiddleware.limitRegister, postRegisterHandler);
oauthRouter.post('/token', cors(), postTokenHandler);
oauthRouter.post('/revoke', cors(), postRevokeHandler);

oauthRouter.get('/authorize', getAuthorizeHandler);
oauthRouter.post('/login', RateLimitMiddleware.limitLogin, postLoginHandler);
oauthRouter.get('/google', getGoogleHandler);
oauthRouter.get('/google/callback', getGoogleCallbackHandler);
oauthRouter.get('/consent', getConsentHandler);
oauthRouter.post('/consent', postConsentHandler);

export default oauthRouter;
