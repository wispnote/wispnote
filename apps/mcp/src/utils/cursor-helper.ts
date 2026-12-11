import { z } from 'zod';

const cursorSchema = z.object({
  page: z.number().int().min(0),
  size: z.number().int().min(1),
});

export type TCursor = z.infer<typeof cursorSchema>;

export class InvalidCursorError extends Error {
  constructor() {
    super('The cursor is not valid. Call the tool again without a cursor.');
  }
}

export function encodeCursor(cursor: TCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString('base64url');
}

export function decodeCursor(value: string): TCursor {
  try {
    return cursorSchema.parse(JSON.parse(Buffer.from(value, 'base64url').toString('utf8')));
  } catch {
    throw new InvalidCursorError();
  }
}
