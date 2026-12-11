import { MemberClient } from '../clients/member-client.js';
import { BackendError } from './backend-helper.js';
import database from './database.js';
import { EncryptionHelper } from './encryption-helper.js';
import Logging from './logging.js';

const REFRESH_MARGIN_SECONDS = 60;

export class MemberSessionExpiredError extends Error {
  constructor() {
    super('The WispNote session behind this connection has ended.');
  }
}

function getExpiresAt(jwt: string): number {
  const payload = JSON.parse(
    Buffer.from(jwt.split('.')[1] ?? '', 'base64url').toString('utf8')
  ) as {
    exp?: number;
  };

  return payload.exp ?? 0;
}

export class MemberSessionHelper {
  static async getAccessToken(grantId: string): Promise<string> {
    const connection = await database.connect();

    try {
      await connection.query('BEGIN');

      const { rows } = await connection.query<{ memberTokens: Buffer }>(
        `SELECT member_tokens AS "memberTokens"
         FROM oauth_grant
         WHERE id = $1 AND revoked_at IS NULL
         FOR UPDATE`,
        [grantId]
      );

      if (!rows[0]) {
        throw new MemberSessionExpiredError();
      }

      const tokens = EncryptionHelper.decryptMemberTokens(rows[0].memberTokens, grantId);
      const nowSeconds = Math.floor(Date.now() / 1000);

      if (getExpiresAt(tokens.accessToken) - nowSeconds > REFRESH_MARGIN_SECONDS) {
        await connection.query(`UPDATE oauth_grant SET last_used_at = now() WHERE id = $1`, [
          grantId,
        ]);
        await connection.query('COMMIT');
        return tokens.accessToken;
      }

      const refreshed = await MemberClient.refreshTokens(tokens.refreshToken).catch(
        (error: unknown) => {
          if (error instanceof BackendError && error.statusCode < 500) {
            return undefined;
          }
          throw error;
        }
      );

      if (!refreshed) {
        Logging.warning('Member session ended, grant is revoked', { grantId });
        await connection.query(`UPDATE oauth_grant SET revoked_at = now() WHERE id = $1`, [
          grantId,
        ]);
        await connection.query(
          `UPDATE oauth_token SET revoked_at = now() WHERE grant_id = $1 AND revoked_at IS NULL`,
          [grantId]
        );
        await connection.query('COMMIT');
        throw new MemberSessionExpiredError();
      }

      await connection.query(
        `UPDATE oauth_grant SET member_tokens = $2, last_used_at = now() WHERE id = $1`,
        [grantId, EncryptionHelper.encryptMemberTokens(refreshed, grantId)]
      );
      await connection.query('COMMIT');

      return refreshed.accessToken;
    } catch (error) {
      await connection.query('ROLLBACK');
      throw error;
    } finally {
      connection.release();
    }
  }
}
