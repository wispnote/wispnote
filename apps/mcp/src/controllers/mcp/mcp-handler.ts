import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import type { Request, Response } from 'express';

import { getToolContext } from '../../utils/authentication-helper.js';
import Logging from '../../utils/logging.js';
import { McpHelper } from '../../utils/mcp-helper.js';

const handleMcpRequest = toNodeHandler(
  createMcpHandler(({ authInfo }) => McpHelper.buildServer(getToolContext(authInfo)), {
    onerror: (error) => Logging.error('MCP request failed', error.message),
  })
);

const mcpHandler = async (req: Request, res: Response): Promise<void> => {
  await handleMcpRequest(req, res, req.body);
};

export default mcpHandler;
