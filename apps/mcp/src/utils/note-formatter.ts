import type { TNote } from '../models/note-model.js';

function quote(text: string): string {
  return JSON.stringify(text);
}

function keepEnd(text: string, limit?: number): string {
  if (limit === undefined || text.length <= limit) {
    return text;
  }
  return `…${text.slice(text.length - limit)}`;
}

function keepStart(text: string, limit?: number): string {
  if (limit === undefined || text.length <= limit) {
    return text;
  }
  return `${text.slice(0, limit)}…`;
}

export function formatNote(note: TNote, contextLimit?: number): string {
  const lines = [
    `Note ${note.id}`,
    `Kind: ${note.kind}`,
    `Saved: ${note.createdAt}`,
    `Source id: ${note.sourceId}`,
  ];

  if (note.section) {
    lines.push(`Section: ${note.section}`);
  }
  if (note.pageNumber) {
    lines.push(`Page: ${note.pageNumber}`);
  }
  if (note.selectedText) {
    lines.push(`Highlight: ${quote(note.selectedText)}`);
  }
  if (note.userNote) {
    lines.push(`User note: ${quote(note.userNote)}`);
  }
  if (note.contextBefore) {
    lines.push(`Text before: ${quote(keepEnd(note.contextBefore, contextLimit))}`);
  }
  if (note.contextAfter) {
    lines.push(`Text after: ${quote(keepStart(note.contextAfter, contextLimit))}`);
  }

  return lines.join('\n');
}
