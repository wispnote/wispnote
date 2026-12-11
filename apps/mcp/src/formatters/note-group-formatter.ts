import type { TNoteGroup } from '../models/note-group-model.js';
import { TextHelper } from '../utils/text-helper.js';

export class NoteGroupFormatter {
  static format(noteGroup: TNoteGroup): string {
    const lines = [`Note group ${noteGroup.id}`, `Title: ${TextHelper.quote(noteGroup.title)}`];

    if (noteGroup.description) {
      lines.push(`Description: ${TextHelper.quote(noteGroup.description)}`);
    }

    lines.push(`Notes: ${noteGroup.noteCount}`);

    return lines.join('\n');
  }
}
