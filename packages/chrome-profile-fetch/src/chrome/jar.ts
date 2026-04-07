import { buildCookieHeader, matchChromeCookies, type ChromeCookieStore } from './cookies.js';
import type { ChromeCookie, CookieMatchOptions } from '../types.js';
import { normalizeHost } from '../utils.js';

export interface ApplySetCookieOptions {
  topFrameSite?: string;
  now?: Date;
}

export class ChromeCookieJar {
  private readonly store: ChromeCookieStore;
  private readonly defaultTopFrameSite?: string;
  private cookies: ChromeCookie[] | null = null;

  public constructor(store: ChromeCookieStore, options: ApplySetCookieOptions = {}) {
    this.store = store;
    this.defaultTopFrameSite = options.topFrameSite;
  }

  public async refreshFromProfile(): Promise<void> {
    await this.store.refresh();
    this.cookies = dedupeCookies(await this.store.getCookies());
  }

  public async getCookies(): Promise<ChromeCookie[]> {
    await this.ensureInitialized();
    this.pruneExpired(new Date());
    return [...(this.cookies ?? [])];
  }

  public async getMatchingCookies(url: URL | string, options: CookieMatchOptions = {}): Promise<ChromeCookie[]> {
    await this.ensureInitialized();
    const now = options.now ?? new Date();
    this.pruneExpired(now);
    return matchChromeCookies(this.cookies ?? [], url, {
      ...options,
      topFrameSite: options.topFrameSite ?? this.defaultTopFrameSite,
      now
    });
  }

  public async getCookieHeader(url: URL | string, options: CookieMatchOptions = {}): Promise<string> {
    await this.ensureInitialized();
    const now = options.now ?? new Date();
    this.pruneExpired(now);
    return buildCookieHeader(this.cookies ?? [], url, {
      ...options,
      topFrameSite: options.topFrameSite ?? this.defaultTopFrameSite,
      now
    });
  }

  public async setCookie(setCookieHeader: string, requestUrl: URL | string, options: ApplySetCookieOptions = {}): Promise<void> {
    await this.ensureInitialized();
    const now = options.now ?? new Date();
    const target = typeof requestUrl === 'string' ? new URL(requestUrl) : requestUrl;
    const parsedCookie = parseSetCookieHeader(setCookieHeader, target, {
      topFrameSite: options.topFrameSite ?? this.defaultTopFrameSite,
      now
    });
    if (!parsedCookie) {
      return;
    }

    this.upsertCookie(parsedCookie, now);
  }

  public async updateFromResponse(
    response: Response,
    requestUrl?: URL | string,
    options: ApplySetCookieOptions = {}
  ): Promise<void> {
    const responseUrl = response.url || (typeof requestUrl === 'string' ? requestUrl : requestUrl?.toString());
    if (!responseUrl) {
      throw new Error('Cannot apply Set-Cookie headers without a request or response URL.');
    }

    const setCookieValues = getSetCookieHeaderValues(response.headers);
    for (const headerValue of setCookieValues) {
      await this.setCookie(headerValue, responseUrl, options);
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (this.cookies !== null) {
      return;
    }

    this.cookies = dedupeCookies(await this.store.getCookies());
  }

  private pruneExpired(now: Date): void {
    if (this.cookies === null) {
      return;
    }

    this.cookies = this.cookies.filter((cookie) => !cookie.expiresAt || cookie.expiresAt.getTime() > now.getTime());
  }

  private upsertCookie(cookie: ChromeCookie, now: Date): void {
    const jar = this.cookies ?? [];
    const nextJar = jar.filter((candidate) => !isSameCookieIdentity(candidate, cookie));

    if (!cookie.expiresAt || cookie.expiresAt.getTime() > now.getTime()) {
      nextJar.push(cookie);
    }

    this.cookies = dedupeCookies(nextJar);
  }
}

function dedupeCookies(cookies: ChromeCookie[]): ChromeCookie[] {
  const map = new Map<string, ChromeCookie>();
  for (const cookie of cookies) {
    map.set(cookieIdentity(cookie), cookie);
  }
  return [...map.values()];
}

function cookieIdentity(cookie: ChromeCookie): string {
  return [
    cookie.domain,
    cookie.hostOnly ? 'host' : 'domain',
    cookie.path,
    cookie.name,
    cookie.topFrameSite ?? ''
  ].join('\u0001');
}

function isSameCookieIdentity(left: ChromeCookie, right: ChromeCookie): boolean {
  return cookieIdentity(left) === cookieIdentity(right);
}

function parseSetCookieHeader(
  headerValue: string,
  requestUrl: URL,
  options: ApplySetCookieOptions
): ChromeCookie | null {
  const segments = headerValue
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  if (segments.length === 0) {
    return null;
  }

  const firstEquals = segments[0].indexOf('=');
  if (firstEquals <= 0) {
    return null;
  }

  const now = options.now ?? new Date();
  const name = segments[0].slice(0, firstEquals).trim();
  const value = segments[0].slice(firstEquals + 1);
  let domain = normalizeHost(requestUrl.hostname);
  let hostOnly = true;
  let path = defaultCookiePath(requestUrl.pathname);
  let secure = false;
  let httpOnly = false;
  let sameSite: number | null = null;
  let expiresAt: Date | null = null;
  let hasExpires = false;
  let persistent = false;
  let partitioned = false;

  for (const segment of segments.slice(1)) {
    const equalsIndex = segment.indexOf('=');
    const attributeName = (equalsIndex === -1 ? segment : segment.slice(0, equalsIndex)).trim().toLowerCase();
    const attributeValue = (equalsIndex === -1 ? '' : segment.slice(equalsIndex + 1)).trim();

    switch (attributeName) {
      case 'domain': {
        const normalized = normalizeHost(attributeValue);
        if (normalized) {
          domain = normalized;
          hostOnly = false;
        }
        break;
      }
      case 'path':
        path = normalizeCookiePath(attributeValue || '/');
        break;
      case 'secure':
        secure = true;
        break;
      case 'httponly':
        httpOnly = true;
        break;
      case 'expires': {
        const parsed = new Date(attributeValue);
        if (!Number.isNaN(parsed.getTime())) {
          expiresAt = parsed;
          hasExpires = true;
          persistent = true;
        }
        break;
      }
      case 'max-age': {
        const seconds = Number(attributeValue);
        if (Number.isFinite(seconds)) {
          hasExpires = true;
          persistent = true;
          expiresAt = seconds <= 0 ? new Date(0) : new Date(now.getTime() + seconds * 1000);
        }
        break;
      }
      case 'samesite':
        sameSite = parseSameSite(attributeValue);
        break;
      case 'partitioned':
        partitioned = true;
        break;
      default:
        break;
    }
  }

  return {
    domain,
    hostOnly,
    topFrameSite: partitioned ? normalizeTopFrameSite(options.topFrameSite ?? requestUrl.origin) : null,
    name,
    value,
    path,
    secure,
    httpOnly,
    hasExpires,
    persistent,
    sameSite,
    sourceScheme: requestUrl.protocol === 'https:' ? 2 : 1,
    creationDate: now,
    lastAccessDate: now,
    expiresAt,
    session: !hasExpires || expiresAt === null
  };
}

function parseSameSite(value: string): number | null {
  switch (value.trim().toLowerCase()) {
    case 'none':
      return 0;
    case 'lax':
      return 1;
    case 'strict':
      return 2;
    default:
      return null;
  }
}

function defaultCookiePath(pathname: string): string {
  if (!pathname || pathname[0] !== '/') {
    return '/';
  }

  if (pathname === '/') {
    return '/';
  }

  const lastSlashIndex = pathname.lastIndexOf('/');
  if (lastSlashIndex <= 0) {
    return '/';
  }

  return pathname.slice(0, lastSlashIndex);
}

function normalizeCookiePath(pathname: string): string {
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

function normalizeTopFrameSite(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
}

function getSetCookieHeaderValues(headers: Headers): string[] {
  const headersWithExtensions = headers as Headers & {
    getSetCookie?: () => string[];
    raw?: () => Record<string, string[] | undefined>;
  };

  if (typeof headersWithExtensions.getSetCookie === 'function') {
    const values = headersWithExtensions.getSetCookie();
    if (Array.isArray(values) && values.length > 0) {
      return values.flatMap((value) => splitCombinedSetCookieHeader(value));
    }
  }

  if (typeof headersWithExtensions.raw === 'function') {
    const raw = headersWithExtensions.raw();
    const values = raw['set-cookie'];
    if (Array.isArray(values) && values.length > 0) {
      return values.flatMap((value) => splitCombinedSetCookieHeader(value));
    }
  }

  const repeatedValues: string[] = [];
  headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') {
      repeatedValues.push(value);
    }
  });
  if (repeatedValues.length > 0) {
    return repeatedValues.flatMap((value) => splitCombinedSetCookieHeader(value));
  }

  const combined = headers.get('set-cookie');
  return combined ? splitCombinedSetCookieHeader(combined) : [];
}

function splitCombinedSetCookieHeader(headerValue: string): string[] {
  const result: string[] = [];
  let current = '';

  for (let index = 0; index < headerValue.length; index += 1) {
    const character = headerValue[index];
    if (character !== ',') {
      current += character;
      continue;
    }

    const remainder = headerValue.slice(index + 1);
    const separatorMatch = /^\s*([!#$%&'*+\-.^_`|~0-9A-Za-z]+)=/.exec(remainder);
    if (separatorMatch) {
      if (current.trim()) {
        result.push(current.trim());
      }
      current = '';
      continue;
    }

    current += character;
  }

  if (current.trim()) {
    result.push(current.trim());
  }

  return result;
}
