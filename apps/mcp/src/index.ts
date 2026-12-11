import { createMcpExpressApp } from '@modelcontextprotocol/express';

import healthRouter from './routes/health.js';
import mcpRouter from './routes/mcp.js';
import { config } from './utils/config.js';
import Logging from './utils/logging.js';

const app = createMcpExpressApp({ host: config.host, allowedHosts: config.allowedHosts });

app.disable('x-powered-by');

app.use('/health', healthRouter);
app.use('/mcp', mcpRouter);

app.listen(config.port, config.host, () => {
  Logging.info(`Server is running at http://${config.host}:${config.port}`);
});
