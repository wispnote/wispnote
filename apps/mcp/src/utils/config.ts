import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envPath = path.resolve(import.meta.dirname, '../../.env');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const DEVELOPMENT_ENCRYPTION_KEY = 'ZGV2ZWxvcG1lbnQtb25seS1rZXktMzItYnl0ZXMhISE=';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(8097),
  HOST: z.string().default('127.0.0.1'),
  PUBLIC_URL: z.url().default('http://localhost:8097'),
  BACKEND_URL: z.url().default('http://localhost:8090'),
  DATABASE_URL: z.string().default('postgres://wispnote:wispnote@localhost:5432/wispnote_mcp'),
  MCP_TOKEN_ENCRYPTION_KEY: z.string().default(''),
  GOOGLE_WEB_CLIENT_ID: z.string().default(''),
  GOOGLE_WEB_CLIENT_SECRET: z.string().default(''),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment:\n${issues.join('\n')}`);
}

const env = parsed.data;
const isProduction = env.NODE_ENV === 'production';

if (isProduction && !env.MCP_TOKEN_ENCRYPTION_KEY) {
  throw new Error('Invalid environment:\nMCP_TOKEN_ENCRYPTION_KEY: required in production');
}

const tokenEncryptionKey = Buffer.from(
  env.MCP_TOKEN_ENCRYPTION_KEY || DEVELOPMENT_ENCRYPTION_KEY,
  'base64'
);

if (tokenEncryptionKey.length !== 32) {
  throw new Error('Invalid environment:\nMCP_TOKEN_ENCRYPTION_KEY: must be 32 bytes in base64');
}

const publicUrl = env.PUBLIC_URL.replace(/\/+$/, '');

export const config = {
  nodeEnv: env.NODE_ENV,
  isProduction,
  port: env.PORT,
  host: env.HOST,
  publicUrl,
  mcpUrl: `${publicUrl}/mcp`,
  allowedHosts: ['localhost', '127.0.0.1', new URL(publicUrl).hostname],
  backendUrl: env.BACKEND_URL.replace(/\/+$/, ''),
  databaseUrl: env.DATABASE_URL,
  tokenEncryptionKey,
  google: {
    clientId: env.GOOGLE_WEB_CLIENT_ID,
    clientSecret: env.GOOGLE_WEB_CLIENT_SECRET,
    isEnabled: Boolean(env.GOOGLE_WEB_CLIENT_ID && env.GOOGLE_WEB_CLIENT_SECRET),
    redirectUri: `${publicUrl}/oauth/google/callback`,
  },
  oauth: {
    requestTtlSeconds: 10 * 60,
    codeTtlSeconds: 60,
    accessTokenTtlSeconds: 60 * 60,
    refreshTokenTtlSeconds: 30 * 24 * 60 * 60,
  },
};
