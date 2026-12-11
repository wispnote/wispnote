import type { TSource } from '../models/source-model.js';

export function formatSource(source: TSource): string {
  const lines = [
    `Source ${source.id}`,
    `Kind: ${source.kind}`,
    `Title: ${JSON.stringify(source.title)}`,
  ];

  if (source.url) {
    lines.push(`URL: ${source.url}`);
  }
  if (source.filePath) {
    lines.push(`File: ${source.filePath}`);
  }
  if (source.appName) {
    lines.push(`App: ${source.appName}`);
  }

  lines.push(`Notes: ${source.noteCount}`);

  if (source.lastActivityAt) {
    lines.push(`Last note saved: ${source.lastActivityAt}`);
  }

  return lines.join('\n');
}
