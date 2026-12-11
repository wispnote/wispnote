import cors from 'cors';
import express from 'express';

import mcpHandler from '../controllers/mcp/mcp-handler.js';
import { isAuth, loadMemberSession } from '../utils/authentication-helper.js';

const mcpRouter = express.Router();

mcpRouter.use(cors({ exposedHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'] }));
mcpRouter.all('/', isAuth, loadMemberSession, mcpHandler);

export default mcpRouter;
