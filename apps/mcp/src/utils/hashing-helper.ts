import crypto from 'node:crypto';

import { config } from './config.js';

const TOKEN_BYTES = 32;

export class HashingHelper {
  static generateToken(): string {
    return crypto.randomBytes(TOKEN_BYTES).toString('base64url');
  }

  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  static getCodeChallenge(codeVerifier: string): string {
    return crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  }

  static sign(purpose: string, value: string): string {
    return crypto
      .createHmac('sha256', config.tokenEncryptionKey)
      .update(`${purpose}:${value}`)
      .digest('base64url');
  }

  static isEqual(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);

    return (
      leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer)
    );
  }
}
