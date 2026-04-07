import test from 'node:test';
import assert from 'node:assert/strict';
import { chmod, mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ChromeCookieJar, ChromeCookieStore, createChromeProfileFetch } from '../dist/esm/index.js';

const execFileAsync = promisify(execFile);

function makeResponse(request, headers = {}) {
  return new Response(JSON.stringify({ cookie: request.headers.get('cookie') }), {
    headers: { 'content-type': 'application/json', ...headers }
  });
}

async function withFakeSqlite3(run) {
  const dir = await mkdtemp(join(tmpdir(), 'fake-sqlite3-'));
  const sqlite3Path = join(dir, 'sqlite3');
  await writeFile(
    sqlite3Path,
    `#!/usr/bin/env python3
import json
import sqlite3
import sys

args = sys.argv[1:]
json_mode = False
if args and args[0] == '-json':
    json_mode = True
    args = args[1:]
if len(args) < 2:
    print('usage: sqlite3 [-json] <db> <query>', file=sys.stderr)
    sys.exit(1)
path, query = args[0], args[1]
conn = sqlite3.connect(path)
try:
    if ';' in query.strip().rstrip(';'):
        conn.executescript(query)
        rows = []
        cols = []
    else:
        cur = conn.execute(query)
        rows = cur.fetchall()
        cols = [d[0] for d in (cur.description or [])]
finally:
    conn.commit()
    conn.close()
if json_mode:
    print(json.dumps([dict(zip(cols, row)) for row in rows]))
else:
    for row in rows:
        print('|'.join('' if value is None else str(value) for value in row))
`,
    'utf8'
  );
  await chmod(sqlite3Path, 0o755);

  const originalPath = process.env.PATH ?? '';
  process.env.PATH = `${dir}:${originalPath}`;
  try {
    await run();
  } finally {
    process.env.PATH = originalPath;
  }
}

test('ChromeCookieStore matches cookies by domain, path, secure flag, and expiry', async () => {
  const store = new ChromeCookieStore({ profilePath: '/tmp/not-used' });
  store.getCookies = async () => [
    {
      domain: '.example.com',
      hostOnly: false,
      name: 'root',
      value: '1',
      path: '/',
      secure: false,
      httpOnly: false,
      hasExpires: false,
      persistent: false,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2026-01-01T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: null,
      session: true,
      topFrameSite: null
    },
    {
      domain: '.example.com',
      hostOnly: false,
      name: 'deep',
      value: '2',
      path: '/app',
      secure: true,
      httpOnly: false,
      hasExpires: true,
      persistent: true,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2026-01-02T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: new Date('2026-12-31T00:00:00Z'),
      session: false,
      topFrameSite: null
    },
    {
      domain: '.example.com',
      hostOnly: false,
      name: 'expired',
      value: '3',
      path: '/',
      secure: false,
      httpOnly: false,
      hasExpires: true,
      persistent: true,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2025-01-01T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: new Date('2025-01-02T00:00:00Z'),
      session: false,
      topFrameSite: null
    }
  ];

  const cookies = await store.getMatchingCookies('https://sub.example.com/app/page', {
    now: new Date('2026-04-01T00:00:00Z')
  });

  assert.deepEqual(
    cookies.map((cookie) => cookie.name),
    ['deep', 'root']
  );
});

test('ChromeCookieStore keeps host-only cookies scoped to the exact host', async () => {
  const store = new ChromeCookieStore({ profilePath: '/tmp/not-used' });
  store.getCookies = async () => [
    {
      domain: 'example.com',
      hostOnly: true,
      name: 'hostOnly',
      value: '1',
      path: '/',
      secure: false,
      httpOnly: false,
      hasExpires: false,
      persistent: false,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2026-01-01T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: null,
      session: true,
      topFrameSite: null
    }
  ];

  assert.equal(await store.getCookieHeader('https://example.com/'), 'hostOnly=1');
  assert.equal(await store.getCookieHeader('https://sub.example.com/'), '');
});

test('ChromeCookieStore invalidates its cache when the cookie DB mtime changes', async () => {
  await withFakeSqlite3(async () => {
    const baseDir = await mkdtemp(join(tmpdir(), 'chrome-profile-fetch-cache-'));
    const profileDir = join(baseDir, 'Default');
    const networkDir = join(profileDir, 'Network');
    const dbPath = join(networkDir, 'Cookies');
    await mkdir(networkDir, { recursive: true });

    await execFileAsync('sqlite3', [
      dbPath,
      `
        CREATE TABLE cookies (
          host_key TEXT,
          name TEXT,
          value TEXT,
          encrypted_value BLOB,
          path TEXT,
          expires_utc INTEGER,
          is_secure INTEGER,
          is_httponly INTEGER,
          has_expires INTEGER,
          is_persistent INTEGER,
          samesite INTEGER,
          source_scheme INTEGER,
          creation_utc INTEGER,
          last_access_utc INTEGER
        );
        INSERT INTO cookies (
          host_key, name, value, encrypted_value, path, expires_utc, is_secure, is_httponly, has_expires,
          is_persistent, samesite, source_scheme, creation_utc, last_access_utc
        ) VALUES (
          '.example.com', 'sid', 'v1', X'', '/', 0, 0, 0, 0, 0, NULL, NULL, 0, 0
        );
      `.replace(/\s+/g, ' ')
    ]);

    const store = new ChromeCookieStore({ profilePath: profileDir });
    store.getOrCreateDecryptionKey = async () => Buffer.alloc(16, 0);

    const first = await store.getCookieHeader('https://example.com');
    assert.equal(first, 'sid=v1');

    await execFileAsync('sqlite3', [dbPath, `UPDATE cookies SET value = 'v2' WHERE name = 'sid';`]);

    const second = await store.getCookieHeader('https://example.com');
    assert.equal(second, 'sid=v2');
  });
});

test('ChromeCookieJar seeds from the profile store and updates itself from Set-Cookie headers', async () => {
  const store = new ChromeCookieStore({ profilePath: '/tmp/not-used' });
  store.getCookies = async () => [
    {
      domain: 'example.com',
      hostOnly: true,
      name: 'sid',
      value: 'v1',
      path: '/',
      secure: false,
      httpOnly: true,
      hasExpires: false,
      persistent: false,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2026-01-01T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: null,
      session: true,
      topFrameSite: null
    }
  ];

  const jar = new ChromeCookieJar(store);
  assert.equal(await jar.getCookieHeader('https://example.com/account'), 'sid=v1');

  await jar.updateFromResponse(
    new Response(null, {
      headers: {
        'set-cookie': 'sid=v2; Path=/; HttpOnly, scoped=1; Path=/app; Max-Age=3600'
      }
    }),
    'https://example.com/app'
  );

  assert.equal(await jar.getCookieHeader('https://example.com/app'), 'scoped=1; sid=v2');
  assert.equal(await jar.getCookieHeader('https://example.com/'), 'sid=v2');
});

test('createChromeProfileFetch injects cookie header, preserves explicit cookie header by default, and captures Set-Cookie', async () => {
  let requestCount = 0;
  const chromeFetch = createChromeProfileFetch({
    profilePath: '/tmp/not-used',
    fetchImpl: async (request) => {
      requestCount += 1;
      if (requestCount === 1) {
        return makeResponse(request, { 'set-cookie': 'sid=updated; Path=/; HttpOnly' });
      }

      return makeResponse(request);
    }
  });

  chromeFetch.cookieStore.getCookies = async () => [
    {
      domain: 'example.com',
      hostOnly: true,
      name: 'sid',
      value: 'seed',
      path: '/',
      secure: false,
      httpOnly: true,
      hasExpires: false,
      persistent: false,
      sameSite: null,
      sourceScheme: null,
      creationDate: new Date('2026-01-01T00:00:00Z'),
      lastAccessDate: null,
      expiresAt: null,
      session: true,
      topFrameSite: null
    }
  ];

  const response = await chromeFetch('https://example.com/path');
  const payload = await response.json();
  assert.equal(payload.cookie, 'sid=seed');

  const followUpResponse = await chromeFetch('https://example.com/path');
  const followUpPayload = await followUpResponse.json();
  assert.equal(followUpPayload.cookie, 'sid=updated');

  const explicitResponse = await chromeFetch('https://example.com/path', {
    headers: { cookie: 'manual=1' }
  });
  const explicitPayload = await explicitResponse.json();
  assert.equal(explicitPayload.cookie, 'manual=1');
});
