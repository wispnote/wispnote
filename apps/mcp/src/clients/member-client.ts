import type { TMember, TMemberTokens } from '../models/member-model.js';
import { BackendHelper } from '../utils/backend-helper.js';

function toMemberTokens(tokens: TMemberTokens): TMemberTokens {
  return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
}

export class MemberClient {
  static async login(email: string, password: string): Promise<TMemberTokens> {
    const tokens = await BackendHelper.post<TMemberTokens>('/v1/login', { email, password });

    return toMemberTokens(tokens);
  }

  static async loginWithGoogleIdToken(idToken: string): Promise<TMemberTokens> {
    const tokens = await BackendHelper.post<TMemberTokens>('/v1/login/google/id-token', {
      idToken,
      signInOnly: true,
    });

    return toMemberTokens(tokens);
  }

  static async refreshTokens(refreshToken: string): Promise<TMemberTokens> {
    const tokens = await BackendHelper.post<TMemberTokens>('/v1/refresh', { token: refreshToken });

    return toMemberTokens(tokens);
  }

  static getMe(accessToken: string): Promise<TMember> {
    return BackendHelper.get<TMember>(accessToken, '/v1/members/me');
  }
}
