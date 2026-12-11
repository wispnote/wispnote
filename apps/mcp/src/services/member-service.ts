import { MemberClient } from '../clients/member-client.js';

export class MemberService {
  static async isSemanticSearchOn(accessToken: string): Promise<boolean> {
    try {
      const [featureFlags, setting] = await Promise.all([
        MemberClient.getFeatureFlags(accessToken),
        MemberClient.getSetting(accessToken),
      ]);

      return featureFlags.semanticSearchAvailable && setting.semanticSearchEnabled;
    } catch {
      return true;
    }
  }
}
