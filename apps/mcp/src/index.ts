import { createMcpExpressApp, mcpAuthMetadataRouter } from '@modelcontextprotocol/express';

import { SUPPORTED_SCOPES } from './models/tool-model.js';
import healthRouter from './routes/health.js';
import mcpRouter from './routes/mcp.js';
import oauthRouter from './routes/oauth.js';
import { config } from './utils/config.js';
import Logging from './utils/logging.js';
import { MigrationHelper } from './utils/migration-helper.js';
import { ErrorHelper } from './utils/error-helper.js';

await MigrationHelper.run();

const app = createMcpExpressApp({ host: config.host, allowedHosts: config.allowedHosts });

app.disable('x-powered-by');
if (config.isProduction) {
  app.set('trust proxy', 1);
}

app.use(Logging.requestLogger);

///// OAuth discovery documents
app.use(
  mcpAuthMetadataRouter({
    oauthMetadata: {
      issuer: config.publicUrl,
      authorization_endpoint: `${config.publicUrl}/oauth/authorize`,
      token_endpoint: `${config.publicUrl}/oauth/token`,
      registration_endpoint: `${config.publicUrl}/oauth/register`,
      revocation_endpoint: `${config.publicUrl}/oauth/revoke`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      scopes_supported: SUPPORTED_SCOPES,
      authorization_response_iss_parameter_supported: true,
    },
    resourceServerUrl: new URL(config.mcpUrl),
    scopesSupported: SUPPORTED_SCOPES,
    resourceName: 'WispNote',
    dangerouslyAllowInsecureIssuerUrl: !config.isProduction,
  })
);

///// Routes
app.use('/health', healthRouter);
app.use('/oauth', oauthRouter);
app.use('/mcp', mcpRouter);

///// Errors
app.use(ErrorHelper.errorHandler);

///// Start server
app.listen(config.port, config.host, () => {
  Logging.info(`Server is running at ${config.publicUrl}`);
});
