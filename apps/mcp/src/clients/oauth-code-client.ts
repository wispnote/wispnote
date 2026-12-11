import type { TOauthCode, TOauthCodeCreateParams } from '../models/oauth-model.js';
import { DatabaseClient, type TDatabaseExecutor } from './database-client.js';

const CODE_COLUMNS = `
  grant_id AS "grantId",
  redirect_uri AS "redirectUri",
  code_challenge AS "codeChallenge",
  resource,
  expires_at AS "expiresAt"
`;

export class OauthCodeClient {
  static async createCode(
    code: TOauthCodeCreateParams,
    executor?: TDatabaseExecutor
  ): Promise<void> {
    await DatabaseClient.query(
      `INSERT INTO oauth_code (code_hash, grant_id, redirect_uri, code_challenge, resource, expires_at)
       VALUES ($1, $2, $3, $4, $5, now() + make_interval(secs => $6))`,
      [
        code.codeHash,
        code.grantId,
        code.redirectUri,
        code.codeChallenge,
        code.resource,
        code.ttlSeconds,
      ],
      executor
    );
  }

  static async useCode(codeHash: string): Promise<TOauthCode | undefined> {
    const rows = await DatabaseClient.query<TOauthCode>(
      `UPDATE oauth_code SET used_at = now()
       WHERE code_hash = $1 AND used_at IS NULL
       RETURNING ${CODE_COLUMNS}`,
      [codeHash]
    );

    return rows[0];
  }

  static async getGrantIdByCode(codeHash: string): Promise<string | undefined> {
    const rows = await DatabaseClient.query<{ grantId: string }>(
      `SELECT grant_id AS "grantId" FROM oauth_code WHERE code_hash = $1`,
      [codeHash]
    );

    return rows[0]?.grantId;
  }
}
