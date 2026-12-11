import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envPath = path.resolve(import.meta.dirname, '../../.env');
const packagePath = path.resolve(import.meta.dirname, '../../package.json');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1'];
const DEVELOPMENT_ENCRYPTION_KEY = 'ZGV2ZWxvcG1lbnQtb25seS1rZXktMzItYnl0ZXMhISE=';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(8097),
  HOST: z.string().default('127.0.0.1'),
  PUBLIC_URL: z.url().default('http://localhost:8097'),
  BACKEND_URL: z.url().default('http://localhost:8090'),
  DATABASE_URL: z.string().default('postgres://wispnote:wispnote@localhost:5432/wispnote_mcp'),
  DATABASE_POOL_SIZE: z.coerce.number().int().positive().default(10),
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

const publicUrl = env.PUBLIC_URL.replace(/\/+$/, '');
const isLocalUrl = LOCAL_HOSTNAMES.includes(new URL(publicUrl).hostname);

if (!env.MCP_TOKEN_ENCRYPTION_KEY && (isProduction || !isLocalUrl)) {
  throw new Error(
    'Invalid environment:\nMCP_TOKEN_ENCRYPTION_KEY: required in production and when PUBLIC_URL is not localhost'
  );
}

const tokenEncryptionKey = Buffer.from(
  env.MCP_TOKEN_ENCRYPTION_KEY || DEVELOPMENT_ENCRYPTION_KEY,
  'base64'
);

if (tokenEncryptionKey.length !== 32) {
  throw new Error('Invalid environment:\nMCP_TOKEN_ENCRYPTION_KEY: must be 32 bytes in base64');
}

const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8')) as { version: string };

export const config = {
  nodeEnv: env.NODE_ENV,
  version: packageJson.version,
  isProduction,
  port: env.PORT,
  host: env.HOST,
  publicUrl,
  mcpUrl: `${publicUrl}/mcp`,
  allowedHosts: [...LOCAL_HOSTNAMES, new URL(publicUrl).hostname],
  backendUrl: env.BACKEND_URL.replace(/\/+$/, ''),
  backendTimeoutMs: 10_000,
  databaseUrl: env.DATABASE_URL,
  databasePoolSize: env.DATABASE_POOL_SIZE,
  tokenEncryptionKey,
  google: {
    clientId: env.GOOGLE_WEB_CLIENT_ID,
    clientSecret: env.GOOGLE_WEB_CLIENT_SECRET,
    isEnabled: Boolean(env.GOOGLE_WEB_CLIENT_ID && env.GOOGLE_WEB_CLIENT_SECRET),
    redirectUri: `${publicUrl}/oauth/google/callback`,
    timeoutMs: 10_000,
  },
  oauth: {
    requestTtlSeconds: 10 * 60,
    codeTtlSeconds: 60,
    accessTokenTtlSeconds: 60 * 60,
    refreshTokenTtlSeconds: 30 * 24 * 60 * 60,
    refreshTokenReuseGraceSeconds: 60,
  },
  rateLimit: {
    windowMs: 60 * 1000,
    loginLimit: 5,
    registerLimit: 20,
  },
  tools: {
    notes: { defaultLimit: 10, maxLimit: 25 },
    sources: { defaultLimit: 25, maxLimit: 50 },
    contextLimit: 500,
  },
};
