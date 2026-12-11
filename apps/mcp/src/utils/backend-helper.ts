import { config } from './config.js';

const REQUEST_TIMEOUT_MS = 10_000;

type TBackendErrorBody = {
  errorCode?: string;
  errorMessage?: string;
};

type TQuery = Record<string, string | number | undefined>;

export class BackendError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorMessage: string,
    public readonly errorCode?: string
  ) {
    super(errorMessage);
  }
}

export class BackendUnreachableError extends Error {
  constructor(cause: unknown) {
    super('The WispNote backend could not be reached.', { cause });
  }
}

export class BackendHelper {
  static async get<TResult>(
    accessToken: string,
    path: string,
    query: TQuery = {}
  ): Promise<TResult> {
    const url = new URL(config.backendUrl + path);

    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await BackendHelper.send(url, accessToken);

    if (!response.ok) {
      const body = await BackendHelper.readErrorBody(response);
      throw new BackendError(
        response.status,
        body.errorMessage ?? `Backend answered ${response.status}.`,
        body.errorCode
      );
    }

    const body = (await response.json()) as { result: TResult };

    return body.result;
  }

  private static async send(url: URL, accessToken: string): Promise<Response> {
    try {
      return await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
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
