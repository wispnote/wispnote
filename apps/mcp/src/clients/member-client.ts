import type {
  TFeatureFlags,
  TMember,
  TMemberSetting,
  TMemberTokens,
} from '../models/member-model.js';
import { BackendClient } from './backend-client.js';

function toMemberTokens(tokens: TMemberTokens): TMemberTokens {
  return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
}

export class MemberClient {
  static async login(email: string, password: string): Promise<TMemberTokens> {
    const tokens = await BackendClient.post<TMemberTokens>('/v1/login', { email, password });

    return toMemberTokens(tokens);
  }

  static async loginWithGoogleIdToken(idToken: string): Promise<TMemberTokens> {
    const tokens = await BackendClient.post<TMemberTokens>('/v1/login/google/id-token', {
      idToken,
      signInOnly: true,
    });

    return toMemberTokens(tokens);
  }

  static async refreshTokens(refreshToken: string): Promise<TMemberTokens> {
    const tokens = await BackendClient.post<TMemberTokens>('/v1/refresh', { token: refreshToken });

    return toMemberTokens(tokens);
  }

  static getMe(accessToken: string): Promise<TMember> {
    return BackendClient.get<TMember>(accessToken, '/v1/members/me');
  }

  static getFeatureFlags(accessToken: string): Promise<TFeatureFlags> {
    return BackendClient.get<TFeatureFlags>(accessToken, '/v1/members/me/feature-flags');
  }

  static getSetting(accessToken: string): Promise<TMemberSetting> {
    return BackendClient.get<TMemberSetting>(accessToken, '/v1/members/me/settings');
  }
}
