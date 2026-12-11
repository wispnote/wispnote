import type { TNote, TNoteListParams } from '../models/note-model.js';
import type { TPage } from '../models/page-model.js';
import { BackendHelper } from '../utils/backend-helper.js';

export class NoteClient {
  static getNotes(accessToken: string, params: TNoteListParams): Promise<TPage<TNote>> {
    return BackendHelper.get<TPage<TNote>>(accessToken, '/v1/notes', { ...params });
  }

  static getNoteById(accessToken: string, noteId: string): Promise<TNote> {
    return BackendHelper.get<TNote>(accessToken, `/v1/notes/${encodeURIComponent(noteId)}`);
  }
}
