import type { Server } from 'node:http';

import { TErrorResponse } from 'shared/types/common';

export type TAppleCallback = {
  idToken: string;
  authorizationCode?: string;
};

export type TActiveFlow = {
  server: Server;
  timer: NodeJS.Timeout;
  reject: (error: TErrorResponse) => void;
};
