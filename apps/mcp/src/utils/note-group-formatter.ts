import type { TNoteGroup } from '../models/note-group-model.js';

export function formatNoteGroup(noteGroup: TNoteGroup): string {
  const lines = [`Note group ${noteGroup.id}`, `Title: ${JSON.stringify(noteGroup.title)}`];

  if (noteGroup.description) {
    lines.push(`Description: ${JSON.stringify(noteGroup.description)}`);
  }

  lines.push(`Notes: ${noteGroup.noteCount}`);

  return lines.join('\n');
}
