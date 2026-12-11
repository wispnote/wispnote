import express from 'express';

import mcpHandler from '../controllers/mcp/mcp-handler.js';
import { isAuth } from '../utils/authentication-helper.js';

const mcpRouter = express.Router();

mcpRouter.all('/', isAuth, mcpHandler);

export default mcpRouter;
