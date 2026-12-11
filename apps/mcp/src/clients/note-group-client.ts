import type { TNoteGroup } from '../models/note-group-model.js';
import { BackendHelper } from '../utils/backend-helper.js';

export class NoteGroupClient {
  static getNoteGroups(accessToken: string, search?: string): Promise<TNoteGroup[]> {
    return BackendHelper.get<TNoteGroup[]>(accessToken, '/v1/note-groups', { search });
  }

  static getNoteGroupById(accessToken: string, noteGroupId: string): Promise<TNoteGroup> {
    return BackendHelper.get<TNoteGroup>(
      accessToken,
      `/v1/note-groups/${encodeURIComponent(noteGroupId)}`
    );
  }
}
