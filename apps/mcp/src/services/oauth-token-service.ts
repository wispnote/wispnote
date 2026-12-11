import { DatabaseClient, type TDatabaseExecutor } from '../clients/database-client.js';
import { OauthCodeClient } from '../clients/oauth-code-client.js';
import { OauthGrantClient } from '../clients/oauth-grant-client.js';
import { OauthTokenClient } from '../clients/oauth-token-client.js';
import { OauthError } from '../models/error-model.js';
import {
  OauthTokenKind,
  type TAuthorizationCodeExchange,
  type TOauthGrant,
  type TOauthTokenResponse,
  type TRefreshTokenExchange,
} from '../models/oauth-model.js';
import { config } from '../utils/config.js';
import { HashingHelper } from '../utils/hashing-helper.js';
import { RedirectHelper } from '../utils/redirect-helper.js';

const INVALID_CODE_MESSAGE = 'The authorization code is not valid.';
const INVALID_REFRESH_TOKEN_MESSAGE = 'The refresh token is not valid.';

export class OauthTokenService {
  static async exchangeAuthorizationCode(
    exchange: TAuthorizationCodeExchange
  ): Promise<TOauthTokenResponse> {
    const codeHash = HashingHelper.hashToken(exchange.code);
    const code = await OauthCodeClient.useCode(codeHash);

    if (!code) {
      const reusedGrantId = await OauthCodeClient.getGrantIdByCode(codeHash);
      if (reusedGrantId) {
        await OauthTokenService.revokeGrant(reusedGrantId);
      }
      throw OauthError.invalidGrant(INVALID_CODE_MESSAGE);
    }

    const grant = await OauthGrantClient.getActiveGrantById(code.grantId);

    if (!grant || grant.appId !== exchange.appId || code.expiresAt.getTime() <= Date.now()) {
      throw OauthError.invalidGrant(INVALID_CODE_MESSAGE);
    }
    if (exchange.redirectUri !== undefined && exchange.redirectUri !== code.redirectUri) {
      throw OauthError.invalidGrant('The redirect URI does not match.');
    }
    if (
      !HashingHelper.isEqual(
        HashingHelper.getCodeChallenge(exchange.codeVerifier),
        code.codeChallenge
      )
    ) {
      throw OauthError.invalidGrant('The code verifier does not match.');
    }
    if (exchange.resource && !RedirectHelper.isMcpResource(exchange.resource)) {
      throw new OauthError(400, 'invalid_target', 'The resource is not this server.');
    }

    return OauthTokenService.issueTokens(grant);
  }

  static async exchangeRefreshToken(exchange: TRefreshTokenExchange): Promise<TOauthTokenResponse> {
    const tokenHash = HashingHelper.hashToken(exchange.refreshToken);
    const token = await OauthTokenClient.getTokenByHash(tokenHash);
    const grant =
      token?.kind === OauthTokenKind.REFRESH
        ? await OauthGrantClient.getActiveGrantById(token.grantId)
        : undefined;

    if (!token || !grant || grant.appId !== exchange.appId) {
      throw OauthError.invalidGrant(INVALID_REFRESH_TOKEN_MESSAGE);
    }
    if (token.revokedAt) {
      const reusedAfterSeconds = (Date.now() - token.revokedAt.getTime()) / 1000;
      if (reusedAfterSeconds > config.oauth.refreshTokenReuseGraceSeconds) {
        await OauthTokenService.revokeGrant(grant.id);
      }
      throw OauthError.invalidGrant(INVALID_REFRESH_TOKEN_MESSAGE);
    }

    const tokens = await DatabaseClient.withTransaction(async (transaction) => {
      const isUsed = await OauthTokenClient.useRefreshToken(tokenHash, transaction);

      return isUsed ? OauthTokenService.createTokens(grant, transaction) : undefined;
    });

    if (!tokens) {
      throw OauthError.invalidGrant(INVALID_REFRESH_TOKEN_MESSAGE);
    }

    return tokens;
  }

  static async revokeToken(token: string): Promise<void> {
    const tokenHash = HashingHelper.hashToken(token);
    const storedToken = await OauthTokenClient.getTokenByHash(tokenHash);

    if (storedToken?.kind === OauthTokenKind.REFRESH) {
      await OauthTokenService.revokeGrant(storedToken.grantId);
    } else if (storedToken) {
      await OauthTokenClient.revokeToken(tokenHash);
    }
  }

  static async revokeGrant(grantId: string): Promise<void> {
    await DatabaseClient.withTransaction(async (transaction) => {
      await OauthGrantClient.revokeGrant(grantId, transaction);
      await OauthTokenClient.revokeTokensByGrantId(grantId, transaction);
    });
  }

  private static issueTokens(grant: TOauthGrant): Promise<TOauthTokenResponse> {
    return DatabaseClient.withTransaction((transaction) =>
      OauthTokenService.createTokens(grant, transaction)
    );
  }

  private static async createTokens(
    grant: TOauthGrant,
    transaction: TDatabaseExecutor
  ): Promise<TOauthTokenResponse> {
    const accessToken = HashingHelper.generateToken();
    const refreshToken = HashingHelper.generateToken();

    await OauthTokenClient.createToken(
      {
        tokenHash: HashingHelper.hashToken(accessToken),
        grantId: grant.id,
        kind: OauthTokenKind.ACCESS,
        ttlSeconds: config.oauth.accessTokenTtlSeconds,
      },
      transaction
    );
    await OauthTokenClient.createToken(
      {
        tokenHash: HashingHelper.hashToken(refreshToken),
        grantId: grant.id,
        kind: OauthTokenKind.REFRESH,
        ttlSeconds: config.oauth.refreshTokenTtlSeconds,
      },
      transaction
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
