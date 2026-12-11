import type { TSource } from '../models/source-model.js';
import { TextHelper } from '../utils/text-helper.js';

export class SourceFormatter {
  static format(source: TSource): string {
    const lines = [
      `Source ${source.id}`,
      `Kind: ${source.kind}`,
      `Title: ${TextHelper.quote(source.title)}`,
    ];

    if (source.url) {
      lines.push(`URL: ${TextHelper.quote(source.url)}`);
    }
    if (source.filePath) {
      lines.push(`File: ${TextHelper.quote(source.filePath)}`);
    }
    if (source.appName) {
      lines.push(`App: ${TextHelper.quote(source.appName)}`);
    }

    lines.push(`Notes: ${source.noteCount}`);

    if (source.lastActivityAt) {
      lines.push(`Last note saved: ${source.lastActivityAt}`);
    }

    return lines.join('\n');
  }
}
