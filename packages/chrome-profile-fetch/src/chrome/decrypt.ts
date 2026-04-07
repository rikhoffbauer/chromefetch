import { createDecipheriv, createHash, pbkdf2Sync } from 'node:crypto';

const SALT = 'saltysalt';
const IV = Buffer.alloc(16, 0x20);
const ITERATIONS = 1003;
const KEY_LENGTH_BYTES = 16;
const PREFIX = Buffer.from('v10', 'utf8');
const DOMAIN_HASH_LENGTH = 32;

export function deriveChromeCookieKey(safeStoragePassword: string): Buffer {
  return pbkdf2Sync(safeStoragePassword, SALT, ITERATIONS, KEY_LENGTH_BYTES, 'sha1');
}

export function decryptChromeCookieValue(encryptedValueHex: string, key: Buffer, hostKey?: string): string {
  const encrypted = Buffer.from(encryptedValueHex, 'hex');
  if (encrypted.length === 0) {
    return '';
  }

  const ciphertext = encrypted.subarray(0, PREFIX.length).equals(PREFIX)
    ? encrypted.subarray(PREFIX.length)
    : encrypted;

  const decipher = createDecipheriv('aes-128-cbc', key, IV);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return stripDomainHashPrefix(stripPkcs7Padding(decrypted), hostKey).toString('utf8');
}

export function stripDomainHashPrefix(buffer: Buffer, hostKey?: string): Buffer {
  if (!hostKey || buffer.length < DOMAIN_HASH_LENGTH) {
    return buffer;
  }

  const expectedHash = createHash('sha256').update(hostKey).digest();
  if (buffer.subarray(0, DOMAIN_HASH_LENGTH).equals(expectedHash)) {
    return buffer.subarray(DOMAIN_HASH_LENGTH);
  }

  return buffer;
}

function stripPkcs7Padding(buffer: Buffer): Buffer {
  if (buffer.length === 0) {
    return buffer;
  }

  const paddingLength = buffer[buffer.length - 1] ?? 0;
  if (paddingLength <= 0 || paddingLength > 16 || paddingLength > buffer.length) {
    return buffer;
  }

  for (let i = buffer.length - paddingLength; i < buffer.length; i += 1) {
    if (buffer[i] !== paddingLength) {
      return buffer;
    }
  }

  return buffer.subarray(0, buffer.length - paddingLength);
}
