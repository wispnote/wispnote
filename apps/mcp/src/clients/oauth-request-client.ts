import type { TOauthRequest, TOauthRequestMember } from '../models/oauth-model.js';
import { EncryptionHelper } from '../utils/encryption-helper.js';
import { DatabaseClient, type TDatabaseExecutor } from './database-client.js';

type TOauthRequestRow = Omit<TOauthRequest, 'memberTokens'> & {
  memberTokens?: Buffer;
};

const REQUEST_COLUMNS = `
  id,
  app_id AS "appId",
  redirect_uri AS "redirectUri",
  code_challenge AS "codeChallenge",
  scopes,
  state,
  resource,
  google_code_verifier AS "googleCodeVerifier",
  member_id AS "memberId",
  member_email AS "memberEmail",
  member_tokens AS "memberTokens"
`;

export class OauthRequestClient {
  static async createRequest(request: TOauthRequest, ttlSeconds: number): Promise<void> {
    await DatabaseClient.query(
      `INSERT INTO oauth_request (id, app_id, redirect_uri, code_challenge, scopes, state, resource, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now() + make_interval(secs => $8))`,
      [
        request.id,
        request.appId,
        request.redirectUri,
        request.codeChallenge,
        request.scopes,
        request.state,
        request.resource,
        ttlSeconds,
      ]
    );
  }

  static async getActiveRequestById(id: string): Promise<TOauthRequest | undefined> {
    const rows = await DatabaseClient.query<TOauthRequestRow>(
      `SELECT ${REQUEST_COLUMNS} FROM oauth_request WHERE id = $1 AND expires_at > now()`,
      [id]
    );
    const row = rows[0];

    if (!row) {
      return undefined;
    }

    return {
      ...row,
      memberTokens: row.memberTokens
        ? EncryptionHelper.decryptMemberTokens(row.memberTokens, row.id)
        : undefined,
    };
  }

  static async updateGoogleCodeVerifier(id: string, googleCodeVerifier: string): Promise<void> {
    await DatabaseClient.query(`UPDATE oauth_request SET google_code_verifier = $2 WHERE id = $1`, [
      id,
      googleCodeVerifier,
    ]);
  }

  static async updateMember(id: string, member: TOauthRequestMember): Promise<void> {
    await DatabaseClient.query(
      `UPDATE oauth_request SET member_id = $2, member_email = $3, member_tokens = $4 WHERE id = $1`,
      [
        id,
        member.memberId,
        member.memberEmail,
        EncryptionHelper.encryptMemberTokens(member.memberTokens, id),
      ]
    );
  }

  static async deleteRequest(id: string, executor?: TDatabaseExecutor): Promise<void> {
    await DatabaseClient.query(`DELETE FROM oauth_request WHERE id = $1`, [id], executor);
  }

  static async deleteExpiredRequests(): Promise<void> {
    await DatabaseClient.query(`DELETE FROM oauth_request WHERE expires_at <= now()`);
  }
}
