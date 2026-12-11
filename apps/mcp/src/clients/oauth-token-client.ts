import {
  OauthTokenKind,
  type TOauthAccess,
  type TOauthToken,
  type TOauthTokenCreateParams,
} from '../models/oauth-model.js';
import { DatabaseClient, type TDatabaseExecutor } from './database-client.js';

const TOKEN_COLUMNS = `
  grant_id AS "grantId",
  kind,
  expires_at AS "expiresAt",
  revoked_at AS "revokedAt"
`;

export class OauthTokenClient {
  static async createToken(
    token: TOauthTokenCreateParams,
    executor?: TDatabaseExecutor
  ): Promise<void> {
    await DatabaseClient.query(
      `INSERT INTO oauth_token (token_hash, grant_id, kind, expires_at)
       VALUES ($1, $2, $3, now() + make_interval(secs => $4))`,
      [token.tokenHash, token.grantId, token.kind, token.ttlSeconds],
      executor
    );
  }

  static async getTokenByHash(tokenHash: string): Promise<TOauthToken | undefined> {
    const rows = await DatabaseClient.query<TOauthToken>(
      `SELECT ${TOKEN_COLUMNS} FROM oauth_token WHERE token_hash = $1`,
      [tokenHash]
    );

    return rows[0];
  }

  static async getAccessByTokenHash(tokenHash: string): Promise<TOauthAccess | undefined> {
    const rows = await DatabaseClient.query<TOauthAccess>(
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

  static async useRefreshToken(tokenHash: string, executor?: TDatabaseExecutor): Promise<boolean> {
    const rows = await DatabaseClient.query(
      `UPDATE oauth_token SET revoked_at = now()
       WHERE token_hash = $1 AND kind = $2 AND revoked_at IS NULL AND expires_at > now()
       RETURNING token_hash`,
      [tokenHash, OauthTokenKind.REFRESH],
      executor
    );

    return rows.length === 1;
  }

  static async revokeToken(tokenHash: string): Promise<void> {
    await DatabaseClient.query(
      `UPDATE oauth_token SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash]
    );
  }

  static async revokeTokensByGrantId(grantId: string, executor?: TDatabaseExecutor): Promise<void> {
    await DatabaseClient.query(
      `UPDATE oauth_token SET revoked_at = now() WHERE grant_id = $1 AND revoked_at IS NULL`,
      [grantId],
      executor
    );
  }
}
