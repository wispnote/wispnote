import cors from 'cors';
import express from 'express';

import mcpHandler from '../controllers/mcp/mcp-handler.js';
import { AuthenticationMiddleware } from '../middlewares/authentication-middleware.js';

const mcpRouter = express.Router();

mcpRouter.use(cors({ exposedHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'] }));
mcpRouter.all(
  '/',
  AuthenticationMiddleware.requireAuth,
  AuthenticationMiddleware.loadMemberSession,
  mcpHandler
);

export default mcpRouter;
