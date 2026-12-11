import type { TMemberTokens } from '../models/member-model.js';
import type { TOauthGrant } from '../models/oauth-model.js';
import { EncryptionHelper } from '../utils/encryption-helper.js';
import { DatabaseClient, type TDatabaseExecutor } from './database-client.js';

type TOauthGrantRow = Omit<TOauthGrant, 'memberTokens'> & {
  memberTokens: Buffer;
};

const GRANT_COLUMNS = `
  id,
  member_id AS "memberId",
  app_id AS "appId",
  scopes,
  member_tokens AS "memberTokens"
`;

export class OauthGrantClient {
  static async createGrant(grant: TOauthGrant, executor?: TDatabaseExecutor): Promise<void> {
    await DatabaseClient.query(
      `INSERT INTO oauth_grant (id, member_id, app_id, scopes, member_tokens)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        grant.id,
        grant.memberId,
        grant.appId,
        grant.scopes,
        EncryptionHelper.encryptMemberTokens(grant.memberTokens, grant.id),
      ],
      executor
    );
  }

  static async getActiveGrantById(id: string): Promise<TOauthGrant | undefined> {
    const rows = await DatabaseClient.query<TOauthGrantRow>(
      `SELECT ${GRANT_COLUMNS} FROM oauth_grant WHERE id = $1 AND revoked_at IS NULL`,
      [id]
    );
    const row = rows[0];

    if (!row) {
      return undefined;
    }

    return {
      ...row,
      memberTokens: EncryptionHelper.decryptMemberTokens(row.memberTokens, row.id),
    };
  }

  static async updateLastUsedAt(id: string): Promise<void> {
    await DatabaseClient.query(`UPDATE oauth_grant SET last_used_at = now() WHERE id = $1`, [id]);
  }

  static async updateMemberTokens(id: string, memberTokens: TMemberTokens): Promise<boolean> {
    const rows = await DatabaseClient.query(
      `UPDATE oauth_grant SET member_tokens = $2, last_used_at = now()
       WHERE id = $1 AND revoked_at IS NULL
       RETURNING id`,
      [id, EncryptionHelper.encryptMemberTokens(memberTokens, id)]
    );

    return rows.length === 1;
  }

  static async revokeGrant(id: string, executor?: TDatabaseExecutor): Promise<void> {
    await DatabaseClient.query(
      `UPDATE oauth_grant SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`,
      [id],
      executor
    );
  }
}
