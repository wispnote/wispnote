import { z } from 'zod';

import { InvalidCursorError } from '../models/error-model.js';
import type { TCursor, TPage, TPageLimits, TPageParams } from '../models/page-model.js';

const cursorSchema = z.object({
  page: z.number().int().min(0),
  size: z.number().int().min(1),
});

export class PaginationHelper {
  static getLimitSchema(limits: TPageLimits, itemName: string): z.ZodOptional<z.ZodNumber> {
    return z
      .number()
      .int()
      .min(1)
      .max(limits.maxLimit)
      .optional()
      .describe(`How many ${itemName} to return, ${limits.defaultLimit} by default`);
  }

  static getCursorSchema(itemName: string): z.ZodOptional<z.ZodString> {
    return z
      .string()
      .optional()
      .describe(`The next_cursor of the previous call, for more ${itemName}`);
  }

  static getPosition(params: TPageParams, limits: TPageLimits): TCursor {
    const position = params.cursor
      ? PaginationHelper.decodeCursor(params.cursor)
      : { page: 0, size: params.limit ?? limits.defaultLimit };

    return { page: position.page, size: Math.min(position.size, limits.maxLimit) };
  }

  static getSummary<TContent>(page: TPage<TContent>, itemName: string): string {
    const first = page.page * page.size + 1;
    const last = page.page * page.size + page.content.length;
    const title = itemName.charAt(0).toUpperCase() + itemName.slice(1);

    return `${title} ${first} to ${last} of ${page.totalElements}.`;
  }

  static getFooter<TContent>(page: TPage<TContent>, itemName: string): string {
    if (page.isLastPage) {
      return `No more ${itemName}.`;
    }

    return `next_cursor: ${PaginationHelper.encodeCursor({ page: page.page + 1, size: page.size })}`;
  }

  private static encodeCursor(cursor: TCursor): string {
    return Buffer.from(JSON.stringify(cursor)).toString('base64url');
  }

  private static decodeCursor(value: string): TCursor {
    try {
      return cursorSchema.parse(JSON.parse(Buffer.from(value, 'base64url').toString('utf8')));
    } catch {
      throw new InvalidCursorError();
    }
  }
}
