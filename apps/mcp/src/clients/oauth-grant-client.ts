import type { TOauthGrant } from '../models/oauth-model.js';
import database from '../utils/database.js';

const GRANT_COLUMNS = `
  id,
  member_id AS "memberId",
  app_id AS "appId",
  scopes,
  member_tokens AS "memberTokens"
`;

export class OauthGrantClient {
  static async createGrant(grant: TOauthGrant): Promise<void> {
    await database.query(
      `INSERT INTO oauth_grant (id, member_id, app_id, scopes, member_tokens)
       VALUES ($1, $2, $3, $4, $5)`,
      [grant.id, grant.memberId, grant.appId, grant.scopes, grant.memberTokens]
    );
  }

  static async getActiveGrantById(id: string): Promise<TOauthGrant | undefined> {
    const { rows } = await database.query<TOauthGrant>(
      `SELECT ${GRANT_COLUMNS} FROM oauth_grant WHERE id = $1 AND revoked_at IS NULL`,
      [id]
    );

    return rows[0];
  }

  static async revokeGrant(id: string): Promise<void> {
    await database.query(
      `UPDATE oauth_grant SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`,
      [id]
    );
    await database.query(
      `UPDATE oauth_token SET revoked_at = now() WHERE grant_id = $1 AND revoked_at IS NULL`,
      [id]
    );
  }
}
