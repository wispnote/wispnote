import { MemberClient } from '../clients/member-client.js';
import { OauthGrantClient } from '../clients/oauth-grant-client.js';
import { BackendError, MemberSessionExpiredError } from '../models/error-model.js';
import { Logging } from '../utils/logging.js';
import { OauthTokenService } from './oauth-token-service.js';

const REFRESH_MARGIN_SECONDS = 60;
const SESSION_ENDED_STATUS_CODES = [401, 422];

function getExpiresAt(jwt: string): number {
  const payload = JSON.parse(
    Buffer.from(jwt.split('.')[1] ?? '', 'base64url').toString('utf8')
  ) as {
    exp?: number;
  };

  return payload.exp ?? 0;
}

export class MemberSessionService {
  static async getAccessToken(grantId: string): Promise<string> {
    const grant = await OauthGrantClient.getActiveGrantById(grantId);

    if (!grant) {
      throw new MemberSessionExpiredError();
    }

    const tokens = grant.memberTokens;
    const nowSeconds = Math.floor(Date.now() / 1000);

    if (getExpiresAt(tokens.accessToken) - nowSeconds > REFRESH_MARGIN_SECONDS) {
      await OauthGrantClient.updateLastUsedAt(grantId);
      return tokens.accessToken;
    }

    const refreshed = await MemberClient.refreshTokens(tokens.refreshToken).catch(
      (error: unknown) => {
        if (
          error instanceof BackendError &&
          SESSION_ENDED_STATUS_CODES.includes(error.statusCode)
        ) {
          return undefined;
        }
        throw error;
      }
    );

    if (!refreshed) {
      Logging.warning('Member session ended, grant is revoked', { grantId });
      await OauthTokenService.revokeGrant(grantId);
      throw new MemberSessionExpiredError();
    }

    const isSaved = await OauthGrantClient.updateMemberTokens(grantId, refreshed);

    if (!isSaved) {
      throw new MemberSessionExpiredError();
    }

    return refreshed.accessToken;
  }
}
