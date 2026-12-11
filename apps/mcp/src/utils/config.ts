import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(8097),
  HOST: z.string().default('127.0.0.1'),
  ALLOWED_HOSTS: z.string().default('localhost,127.0.0.1'),
  BACKEND_URL: z.url().default('http://localhost:8090'),
  DEV_MEMBER_ACCESS_TOKEN: z.string().default(''),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment:\n${issues.join('\n')}`);
}

const env = parsed.data;

export const config = {
  nodeEnv: env.NODE_ENV,
  isProduction: env.NODE_ENV === 'production',
  port: env.PORT,
  host: env.HOST,
  allowedHosts: env.ALLOWED_HOSTS.split(',').map((host) => host.trim()),
  backendUrl: env.BACKEND_URL.replace(/\/+$/, ''),
  devMemberAccessToken: env.DEV_MEMBER_ACCESS_TOKEN,
};
