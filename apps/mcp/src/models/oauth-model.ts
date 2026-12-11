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

export type TOauthGrant = {
  id: string;
  memberId: string;
  appId: string;
  scopes: ToolScope[];
  memberTokens: Buffer;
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
  memberTokens?: Buffer;
};

export type TOauthCode = {
  grantId: string;
  redirectUri: string;
  codeChallenge: string;
  resource?: string;
  expiresAt: Date;
};

export type TOauthToken = {
  grantId: string;
  kind: OauthTokenKind;
  expiresAt: Date;
  revokedAt?: Date;
};

export type TOauthAccess = {
  grantId: string;
  memberId: string;
  appId: string;
  scopes: ToolScope[];
  expiresAt: Date;
};

export type TOauthTokenResponse = {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  scope: string;
};
