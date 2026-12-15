import { createHash, randomBytes } from 'node:crypto';
import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { shell } from 'electron';

import API_ENDPOINT from 'shared/constants/apiEndpoint';
import { TAppleLoginRequestParams } from 'shared/types/auth.types';
import { TErrorResponse } from 'shared/types/common';
import { TIpcResponse } from 'shared/types/ipc.types';

import { APPLE_SERVICES_ID, BASE_API_URL } from '../constants/environment';
import { log } from '../helpers';
import Api from '../helpers/api';
import { toErrorResponse } from '../ipc/ipc.helpers';
import {
  APPLE_AUTH_URL,
  APPLE_RESPONSE_MODE,
  APPLE_RESPONSE_TYPE,
  APPLE_SCOPES,
  CALLBACK_HOST,
  CALLBACK_PATH,
  CALLBACK_TIMEOUT_MS,
  CANCELLED_ERROR,
  DENIED_ERROR,
  FAILURE_PAGE,
  NOT_CONFIGURED_ERROR,
  SUCCESS_PAGE,
  TIMED_OUT_ERROR,
} from './appleSignIn.constants';
import { TActiveFlow, TAppleCallback } from './appleSignIn.types';

let activeFlow: TActiveFlow | null = null;

function closeActiveFlow(): void {
  if (!activeFlow) {
    return;
  }

  clearTimeout(activeFlow.timer);
  activeFlow.server.closeAllConnections();
  activeFlow.server.close();
  activeFlow = null;
}

function buildAuthUrl(state: string, hashedNonce: string): string {
  const url = new URL(APPLE_AUTH_URL);
  url.searchParams.set('client_id', APPLE_SERVICES_ID);
  url.searchParams.set('redirect_uri', `${BASE_API_URL}${API_ENDPOINT.LOGIN_APPLE_CALLBACK}`);
  url.searchParams.set('response_type', APPLE_RESPONSE_TYPE);
  url.searchParams.set('response_mode', APPLE_RESPONSE_MODE);
  url.searchParams.set('scope', APPLE_SCOPES);
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', hashedNonce);
  return url.toString();
}

function respond(response: ServerResponse, status: number, body: string): void {
  response.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(body);
}

function waitForCallback(hashedNonce: string): Promise<TAppleCallback> {
  return new Promise((resolve, reject) => {
    let state = '';

    const server = createServer((request: IncomingMessage, response: ServerResponse) => {
      const url = new URL(request.url ?? '/', `http://${CALLBACK_HOST}`);

      if (activeFlow?.server !== server || url.pathname !== CALLBACK_PATH) {
        respond(response, 404, '');
        return;
      }

      const idToken = url.searchParams.get('id_token');
      const authorizationCode = url.searchParams.get('code') ?? undefined;
      const returnedState = url.searchParams.get('state');

      if (!idToken || returnedState !== state) {
        respond(response, 400, FAILURE_PAGE);
        log(
          'auth',
          `apple callback rejected: ${url.searchParams.get('error') ?? 'state mismatch'}`
        );
        closeActiveFlow();
        reject(DENIED_ERROR);
        return;
      }

      respond(response, 200, SUCCESS_PAGE);
      closeActiveFlow();
      resolve({ idToken, authorizationCode });
    });

    server.on('error', (error) => {
      log('error', `apple callback server failed: ${error.message}`);

      if (activeFlow?.server === server) {
        closeActiveFlow();
      } else {
        server.close();
      }

      reject(DENIED_ERROR);
    });

    server.listen(0, CALLBACK_HOST, () => {
      const { port } = server.address() as AddressInfo;
      state = `${port}.${randomBytes(32).toString('base64url')}`;

      const timer = setTimeout(() => {
        log('auth', 'apple sign-in timed out');
        closeActiveFlow();
        reject(TIMED_OUT_ERROR);
      }, CALLBACK_TIMEOUT_MS);

      activeFlow = { server, timer, reject };

      log('auth', `apple sign-in waiting on http://${CALLBACK_HOST}:${port}${CALLBACK_PATH}`);
      shell.openExternal(buildAuthUrl(state, hashedNonce)).catch((error: Error) => {
        log('error', `apple sign-in could not open the browser: ${error.message}`);

        if (activeFlow?.server === server) {
          closeActiveFlow();
        }

        reject(DENIED_ERROR);
      });
    });
  });
}

export function cancelAppleSignIn(): void {
  if (!activeFlow) {
    return;
  }

  const { reject } = activeFlow;
  closeActiveFlow();
  log('auth', 'apple sign-in cancelled');
  reject(CANCELLED_ERROR);
}

export async function startAppleSignIn(): Promise<TIpcResponse<null>> {
  if (!APPLE_SERVICES_ID) {
    return { ok: false, error: NOT_CONFIGURED_ERROR };
  }

  cancelAppleSignIn();

  const nonce = randomBytes(32).toString('base64url');
  const hashedNonce = createHash('sha256').update(nonce).digest('hex');

  let callback: TAppleCallback;

  try {
    callback = await waitForCallback(hashedNonce);
  } catch (error) {
    return { ok: false, error: error as TErrorResponse };
  }

  const params: TAppleLoginRequestParams = {
    idToken: callback.idToken,
    nonce,
    authorizationCode: callback.authorizationCode,
  };

  try {
    await Api.post(API_ENDPOINT.LOGIN_APPLE_ID_TOKEN, params);
    log('auth', 'apple sign-in completed');
    return { ok: true, data: null };
  } catch (error) {
    const failure = toErrorResponse(error);
    log('auth', `apple sign-in rejected by backend: ${failure.status}`);
    return { ok: false, error: failure };
  }
}
