import type { TOauthRequest } from '../../models/oauth-model.js';
import { config } from '../config.js';

const LOOPBACK_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]'];

function isLoopback(url: URL): boolean {
  return url.protocol === 'http:' && LOOPBACK_HOSTNAMES.includes(url.hostname);
}

export class RedirectHelper {
  static isAllowedRedirectUri(redirectUri: string): boolean {
    const url = URL.parse(redirectUri);

    if (!url || url.hash || url.username || url.password) {
      return false;
    }
    return url.protocol === 'https:' || isLoopback(url);
  }

  static isRegisteredRedirectUri(redirectUri: string, registeredUris: string[]): boolean {
    if (registeredUris.includes(redirectUri)) {
      return true;
    }

    const url = URL.parse(redirectUri);

    if (!url || !isLoopback(url)) {
      return false;
    }

    return registeredUris.some((registeredUri) => {
      const registered = URL.parse(registeredUri);
      return (
        registered !== null &&
        isLoopback(registered) &&
        registered.hostname === url.hostname &&
        registered.pathname === url.pathname &&
        registered.search === url.search
      );
    });
  }

  static isMcpResource(resource: string): boolean {
    return resource.replace(/\/+$/, '') === config.mcpUrl;
  }

  static getAppRedirectUrl(request: TOauthRequest, params: Record<string, string>): string {
    const url = new URL(request.redirectUri);

    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    if (request.state) {
      url.searchParams.set('state', request.state);
    }
    url.searchParams.set('iss', config.publicUrl);

    return url.toString();
  }
}
