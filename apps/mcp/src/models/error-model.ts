export enum BackendErrorCode {
  NOT_FOUND = 'NOT_FOUND',
  EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED',
  ACCESS_PENDING = 'ACCESS_PENDING',
  ACCESS_REJECTED = 'ACCESS_REJECTED',
  GOOGLE_ACCOUNT_NOT_FOUND = 'GOOGLE_ACCOUNT_NOT_FOUND',
  GOOGLE_LOGIN_FAILED = 'GOOGLE_LOGIN_FAILED',
}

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

export class GoogleLoginError extends Error {
  constructor() {
    super('Google sign-in could not be completed.');
  }
}

export class MemberSessionExpiredError extends Error {
  constructor() {
    super('The WispNote session behind this connection has ended.');
  }
}

export class InvalidCursorError extends Error {
  constructor() {
    super('The cursor is not valid. Call the tool again without a cursor.');
  }
}

export class OauthError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly error: string,
    public readonly errorDescription: string
  ) {
    super(errorDescription);
  }

  static invalidRequest(description: string): OauthError {
    return new OauthError(400, 'invalid_request', description);
  }

  static invalidGrant(description: string): OauthError {
    return new OauthError(400, 'invalid_grant', description);
  }
}

export class PageError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorMessage: string
  ) {
    super(errorMessage);
  }

  static expired(): PageError {
    return new PageError(
      400,
      'This sign-in page has expired. Go back to the app and connect WispNote again.'
    );
  }
}

export class AppRedirectError extends Error {
  constructor(public readonly redirectUrl: string) {
    super('The authorization request is answered with a redirect to the app.');
  }
}
