import test from 'node:test';
import assert from 'node:assert/strict';
import { ChromeCookieStore, createChromeProfileFetch } from '../dist/esm/index.js';

function makeResponse(request) {
  return new Response(JSON.stringify({ cookie: request.headers.get('cookie') }), {
    headers: { 'content-type': 'application/json' }
  });
}

test('ChromeCookieStore matches cookies by domain, path, secure flag, and expiry', async () => {
  const store = new ChromeCookieStore({ profilePath: '/tmp/not-used' });
  store.cookies = [
    {
      domain: '.example.com',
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

test('createChromeProfileFetch injects cookie header and preserves explicit cookie header by default', async () => {
  const chromeFetch = createChromeProfileFetch({
    profilePath: '/tmp/not-used',
    fetchImpl: async (request) => makeResponse(request)
  });

  chromeFetch.cookieStore.cookies = [
    {
      domain: '.example.com',
      name: 'sid',
      value: 'abc',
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

  const response = await chromeFetch('https://example.com/path');
  const payload = await response.json();
  assert.equal(payload.cookie, 'sid=abc');

  const explicitResponse = await chromeFetch('https://example.com/path', {
    headers: { cookie: 'manual=1' }
  });
  const explicitPayload = await explicitResponse.json();
  assert.equal(explicitPayload.cookie, 'manual=1');
});
