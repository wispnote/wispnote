import { BackendError, BackendUnreachableError } from '../models/error-model.js';
import { config } from '../utils/config.js';

type TBackendErrorBody = {
  errorCode?: string;
  errorMessage?: string;
};

type TQuery = Record<string, string | number | undefined>;

export class BackendClient {
  static get<TResult>(accessToken: string, path: string, query: TQuery = {}): Promise<TResult> {
    const url = new URL(config.backendUrl + path);

    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    return BackendClient.send<TResult>(url, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    });
  }

  static post<TResult>(path: string, body: unknown): Promise<TResult> {
    return BackendClient.send<TResult>(new URL(config.backendUrl + path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  }

  private static async send<TResult>(url: URL, init: RequestInit): Promise<TResult> {
    const response = await BackendClient.fetch(url, init);

    if (!response.ok) {
      const body = await BackendClient.readErrorBody(response);
      throw new BackendError(
        response.status,
        body.errorMessage ?? `Backend answered ${response.status}.`,
        body.errorCode
      );
    }

    const body = (await response.json()) as { result: TResult };

    return body.result;
  }

  private static async fetch(url: URL, init: RequestInit): Promise<Response> {
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(config.backendTimeoutMs) });
    } catch (error) {
      throw new BackendUnreachableError(error);
    }
  }

  private static async readErrorBody(response: Response): Promise<TBackendErrorBody> {
    try {
      return (await response.json()) as TBackendErrorBody;
    } catch {
      return {};
    }
  }
}
