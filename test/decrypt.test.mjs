import test from 'node:test';
import assert from 'node:assert/strict';
import { createCipheriv, createHash } from 'node:crypto';
import { decryptChromeCookieValue, deriveChromeCookieKey } from '../dist/esm/index.js';

const IV = Buffer.alloc(16, 0x20);
const PREFIX = Buffer.from('v10', 'utf8');

function encryptLikeChrome(value, key) {
  const cipher = createCipheriv('aes-128-cbc', key, IV);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return Buffer.concat([PREFIX, encrypted]).toString('hex');
}

test('decryptChromeCookieValue decrypts Chrome-style AES-CBC payloads', () => {
  const key = deriveChromeCookieKey('peanutbutter');
  const plaintext = 'session-token';
  const encrypted = encryptLikeChrome(plaintext, key);
  const decrypted = decryptChromeCookieValue(encrypted, key);
  assert.equal(decrypted, plaintext);
});

test('decryptChromeCookieValue strips the host hash prefix when present', () => {
  const key = deriveChromeCookieKey('peanutbutter');
  const hostKey = '.example.com';
  const plaintext = Buffer.concat([createHash('sha256').update(hostKey).digest(), Buffer.from('session-token', 'utf8')]);
  const encrypted = encryptLikeChrome(plaintext, key);
  const decrypted = decryptChromeCookieValue(encrypted, key, hostKey);
  assert.equal(decrypted, 'session-token');
});
