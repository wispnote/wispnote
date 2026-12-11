import crypto from 'node:crypto';

import type { TMemberTokens } from '../models/member-model.js';
import { config } from './config.js';

const ALGORITHM = 'aes-256-gcm';
const KEY_VERSION = 1;
const IV_BYTES = 12;
const TAG_BYTES = 16;

export class EncryptionHelper {
  static encryptMemberTokens(tokens: TMemberTokens, ownerId: string): Buffer {
    const iv = crypto.randomBytes(IV_BYTES);
    const cipher = crypto.createCipheriv(ALGORITHM, config.tokenEncryptionKey, iv);
    cipher.setAAD(Buffer.from(ownerId));

    const encrypted = Buffer.concat([
      cipher.update(JSON.stringify(tokens), 'utf8'),
      cipher.final(),
    ]);

    return Buffer.concat([Buffer.from([KEY_VERSION]), iv, cipher.getAuthTag(), encrypted]);
  }

  static decryptMemberTokens(payload: Buffer, ownerId: string): TMemberTokens {
    if (payload[0] !== KEY_VERSION) {
      throw new Error('Member tokens were encrypted with an unknown key version.');
    }

    const iv = payload.subarray(1, 1 + IV_BYTES);
    const tag = payload.subarray(1 + IV_BYTES, 1 + IV_BYTES + TAG_BYTES);
    const encrypted = payload.subarray(1 + IV_BYTES + TAG_BYTES);

    const decipher = crypto.createDecipheriv(ALGORITHM, config.tokenEncryptionKey, iv);
    decipher.setAAD(Buffer.from(ownerId));
    decipher.setAuthTag(tag);

    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

    return JSON.parse(decrypted.toString('utf8')) as TMemberTokens;
  }
}
