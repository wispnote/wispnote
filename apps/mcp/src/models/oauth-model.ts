import type { TMemberTokens } from './member-model.js';
import type { ToolScope } from './tool-model.js';

export enum OauthTokenKind {
  ACCESS = 'access',
  REFRESH = 'refresh',
}

export type TOauthApp = {
  id: string;
  name?: string;
  redirectUris: string[];
  createdAt: Date;
};

export type TOauthAppCreateParams = {
  id: string;
  name?: string;
  redirectUris: string[];
};

export type TOauthGrant = {
  id: string;
  memberId: string;
  appId: string;
  scopes: ToolScope[];
  memberTokens: TMemberTokens;
};

export type TOauthRequest = {
  id: string;
  appId: string;
  redirectUri: string;
  codeChallenge: string;
  scopes: ToolScope[];
  state?: string;
  resource?: string;
  googleCodeVerifier?: string;
  memberId?: string;
  memberEmail?: string;
  memberTokens?: TMemberTokens;
};

export type TOauthRequestMember = {
  memberId: string;
  memberEmail: string;
  memberTokens: TMemberTokens;
};

export type TOauthCode = {
  grantId: string;
  redirectUri: string;
  codeChallenge: string;
  resource?: string;
  expiresAt: Date;
};

export type TOauthCodeCreateParams = Omit<TOauthCode, 'expiresAt'> & {
  codeHash: string;
  ttlSeconds: number;
};

export type TOauthToken = {
  grantId: string;
  kind: OauthTokenKind;
  expiresAt: Date;
  revokedAt?: Date;
};

export type TOauthTokenCreateParams = {
  tokenHash: string;
  grantId: string;
  kind: OauthTokenKind;
  ttlSeconds: number;
};

export type TOauthAccess = {
  grantId: string;
  memberId: string;
  appId: string;
  scopes: ToolScope[];
  expiresAt: Date;
};

export type TAuthorizationParams = {
  appId?: string;
  redirectUri?: string;
  responseType?: string;
  codeChallenge?: string;
  codeChallengeMethod?: string;
  state?: string;
  scope?: string;
  resource?: string;
};

export type TAuthorizationCodeExchange = {
  appId: string;
  code: string;
  codeVerifier: string;
  redirectUri?: string;
  resource?: string;
};

export type TRefreshTokenExchange = {
  appId: string;
  refreshToken: string;
};

export type TOauthTokenResponse = {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  scope: string;
};
