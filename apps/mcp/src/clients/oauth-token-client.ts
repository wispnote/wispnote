import { OauthTokenKind, type TOauthAccess, type TOauthToken } from '../models/oauth-model.js';
import database from '../utils/database.js';

const TOKEN_COLUMNS = `
  grant_id AS "grantId",
  kind,
  expires_at AS "expiresAt",
  revoked_at AS "revokedAt"
`;

export class OauthTokenClient {
  static async createToken(
    tokenHash: string,
    grantId: string,
    kind: OauthTokenKind,
    ttlSeconds: number
  ): Promise<void> {
    await database.query(
      `INSERT INTO oauth_token (token_hash, grant_id, kind, expires_at)
       VALUES ($1, $2, $3, now() + make_interval(secs => $4))`,
      [tokenHash, grantId, kind, ttlSeconds]
    );
  }

  static async getTokenByHash(tokenHash: string): Promise<TOauthToken | undefined> {
    const { rows } = await database.query<TOauthToken>(
      `SELECT ${TOKEN_COLUMNS} FROM oauth_token WHERE token_hash = $1`,
      [tokenHash]
    );

    return rows[0];
  }

  static async getAccessByTokenHash(tokenHash: string): Promise<TOauthAccess | undefined> {
    const { rows } = await database.query<TOauthAccess>(
      `SELECT oauth_grant.id AS "grantId",
              oauth_grant.member_id AS "memberId",
              oauth_grant.app_id AS "appId",
              oauth_grant.scopes,
              oauth_token.expires_at AS "expiresAt"
       FROM oauth_token
       JOIN oauth_grant ON oauth_grant.id = oauth_token.grant_id
       WHERE oauth_token.token_hash = $1
         AND oauth_token.kind = $2
         AND oauth_token.revoked_at IS NULL
         AND oauth_token.expires_at > now()
         AND oauth_grant.revoked_at IS NULL`,
      [tokenHash, OauthTokenKind.ACCESS]
    );

    return rows[0];
  }

  static async useRefreshToken(tokenHash: string): Promise<string | undefined> {
    const { rows } = await database.query<{ grantId: string }>(
      `UPDATE oauth_token SET revoked_at = now()
       WHERE token_hash = $1 AND kind = $2 AND revoked_at IS NULL AND expires_at > now()
       RETURNING grant_id AS "grantId"`,
      [tokenHash, OauthTokenKind.REFRESH]
    );

    return rows[0]?.grantId;
  }

  static async revokeToken(tokenHash: string): Promise<void> {
    await database.query(
      `UPDATE oauth_token SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash]
    );
  }
}
