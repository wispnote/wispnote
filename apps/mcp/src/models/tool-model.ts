import type { ToolAnnotations } from '@modelcontextprotocol/server';
import type { z } from 'zod';

export enum ToolScope {
  NOTES_READ = 'notes:read',
  NOTES_WRITE = 'notes:write',
}

export const SUPPORTED_SCOPES: ToolScope[] = [ToolScope.NOTES_READ];

export type TToolContext = {
  appId: string;
  scopes: ToolScope[];
  memberAccessToken: string;
};

export type TTool<TInput extends z.ZodObject = z.ZodObject> = {
  name: string;
  title: string;
  description: string;
  inputSchema: TInput;
  annotations: ToolAnnotations;
  requiredScopes: ToolScope[];
  handler(params: z.infer<TInput>, context: TToolContext): Promise<string>;
};
