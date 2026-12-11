import { config } from '../utils/config.js';
import { HashingHelper } from '../utils/hashing-helper.js';

const AUTHORIZATION_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const REQUEST_TIMEOUT_MS = 10_000;

export class GoogleLoginError extends Error {
  constructor() {
    super('Google sign-in could not be completed.');
  }
}

export class GoogleClient {
  static getAuthorizationUrl(state: string, codeVerifier: string): string {
    const url = new URL(AUTHORIZATION_URL);
    url.searchParams.set('client_id', config.google.clientId);
    url.searchParams.set('redirect_uri', config.google.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email');
    url.searchParams.set('state', state);
    url.searchParams.set('code_challenge', HashingHelper.getCodeChallenge(codeVerifier));
    url.searchParams.set('code_challenge_method', 'S256');
    url.searchParams.set('prompt', 'select_account');

    return url.toString();
  }

  static async getIdToken(code: string, codeVerifier: string): Promise<string> {
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        code_verifier: codeVerifier,
        client_id: config.google.clientId,
        client_secret: config.google.clientSecret,
        redirect_uri: config.google.redirectUri,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    }).catch(() => undefined);

    if (!response?.ok) {
      throw new GoogleLoginError();
    }

    const body = (await response.json()) as { id_token?: string };

    if (!body.id_token) {
      throw new GoogleLoginError();
    }

    return body.id_token;
  }
}
