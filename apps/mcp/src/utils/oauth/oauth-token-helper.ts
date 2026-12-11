import { OauthTokenClient } from '../../clients/oauth-token-client.js';
import {
  OauthTokenKind,
  type TOauthGrant,
  type TOauthTokenResponse,
} from '../../models/oauth-model.js';
import { config } from '../config.js';
import { HashingHelper } from '../hashing-helper.js';

export class OauthTokenHelper {
  static async issueTokens(grant: TOauthGrant): Promise<TOauthTokenResponse> {
    const accessToken = HashingHelper.generateToken();
    const refreshToken = HashingHelper.generateToken();

    await OauthTokenClient.createToken(
      HashingHelper.hashToken(accessToken),
      grant.id,
      OauthTokenKind.ACCESS,
      config.oauth.accessTokenTtlSeconds
    );
    await OauthTokenClient.createToken(
      HashingHelper.hashToken(refreshToken),
      grant.id,
      OauthTokenKind.REFRESH,
      config.oauth.refreshTokenTtlSeconds
    );

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: config.oauth.accessTokenTtlSeconds,
      refresh_token: refreshToken,
      scope: grant.scopes.join(' '),
    };
  }
}
