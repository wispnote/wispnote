import type { TNoteGroup } from '../models/note-group-model.js';
import { BackendClient } from './backend-client.js';

export class NoteGroupClient {
  static getNoteGroups(accessToken: string, search?: string): Promise<TNoteGroup[]> {
    return BackendClient.get<TNoteGroup[]>(accessToken, '/v1/note-groups', { search });
  }

  static getNoteGroupById(accessToken: string, noteGroupId: string): Promise<TNoteGroup> {
    return BackendClient.get<TNoteGroup>(
      accessToken,
      `/v1/note-groups/${encodeURIComponent(noteGroupId)}`
    );
  }
}
