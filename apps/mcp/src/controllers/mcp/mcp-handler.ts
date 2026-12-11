import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import type { Request, Response } from 'express';

import { McpService } from '../../services/mcp-service.js';
import { tools } from '../../tools/index.js';
import { Logging } from '../../utils/logging.js';

const handleMcpRequest = toNodeHandler(
  createMcpHandler(({ authInfo }) => McpService.buildServer(tools, authInfo), {
    onerror: (error) => Logging.error('MCP request failed', error.message),
  })
);

const mcpHandler = async (req: Request, res: Response): Promise<void> => {
  await handleMcpRequest(req, res, req.body);
};

export default mcpHandler;
