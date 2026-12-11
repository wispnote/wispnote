import type { TNote } from '../models/note-model.js';
import { TextHelper } from '../utils/text-helper.js';

export class NoteFormatter {
  static format(note: TNote, contextLimit?: number): string {
    const lines = [
      `Note ${note.id}`,
      `Kind: ${note.kind}`,
      `Saved: ${note.createdAt}`,
      `Source id: ${note.sourceId}`,
    ];

    if (note.section) {
      lines.push(`Section: ${TextHelper.quote(note.section)}`);
    }
    if (note.pageNumber) {
      lines.push(`Page: ${note.pageNumber}`);
    }
    if (note.selectedText) {
      lines.push(`Highlight: ${TextHelper.quote(note.selectedText)}`);
    }
    if (note.userNote) {
      lines.push(`User note: ${TextHelper.quote(note.userNote)}`);
    }
    if (note.contextBefore) {
      lines.push(
        `Text before: ${TextHelper.quote(TextHelper.keepEnd(note.contextBefore, contextLimit))}`
      );
    }
    if (note.contextAfter) {
      lines.push(
        `Text after: ${TextHelper.quote(TextHelper.keepStart(note.contextAfter, contextLimit))}`
      );
    }

    return lines.join('\n');
  }
}
