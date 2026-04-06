import { join } from 'node:path';
import {
  type ChromeCookie,
  type ChromeProfileOptions,
  type CookieMatchOptions,
  type RawChromeCookieRecord
} from '../types.js';
import { chromeTimeToDate, execFileText, fileExists, normalizeHost, stripLeadingDot, withTemporaryCopy } from '../utils.js';
import { decryptChromeCookieValue, deriveChromeCookieKey } from './decrypt.js';
import { getChromeSafeStoragePassword } from './keychain.js';

const COOKIE_PATH_CANDIDATES = ['Network/Cookies', 'Cookies'];

export class ChromeCookieStore {
  private readonly options: ChromeProfileOptions;
  private cookies: ChromeCookie[] | null = null;
  private decryptionKey: Buffer | null = null;

  public constructor(options: ChromeProfileOptions) {
    this.options = {
      browser: 'chrome',
      reloadCookiesOnEachRequest: false,
      ...options
    };
  }

  public async refresh(): Promise<void> {
    this.cookies = await this.loadCookies();
  }

  public async getCookies(): Promise<ChromeCookie[]> {
    if (this.options.reloadCookiesOnEachRequest || this.cookies === null) {
      await this.refresh();
    }

    return this.cookies ?? [];
  }

  public async getCookieHeader(url: URL | string, options: CookieMatchOptions = {}): Promise<string> {
    const matched = await this.getMatchingCookies(url, options);
    return matched.map((cookie) => `${cookie.name}=${cookie.value}`).join('; ');
  }

  public async getMatchingCookies(url: URL | string, options: CookieMatchOptions = {}): Promise<ChromeCookie[]> {
    const target = typeof url === 'string' ? new URL(url) : url;
    const cookies = await this.getCookies();
    const now = options.now ?? new Date();
    const hostname = normalizeHost(target.hostname);
    const isHttps = target.protocol === 'https:';
    const requestPath = normalizePath(target.pathname);
    const topFrameSite = options.topFrameSite ?? this.options.topFrameSite;

    return cookies
      .filter((cookie) => cookieMatchesUrl(cookie, { hostname, requestPath, isHttps, now, topFrameSite }))
      .sort(compareCookiesForHeaderOrder);
  }

  private async loadCookies(): Promise<ChromeCookie[]> {
    const cookieDbPath = await resolveCookieDbPath(this.options.profilePath, this.options.cookieDbPath);
    const rawRows = await readCookiesFromSqlite(cookieDbPath);
    const key = await this.getOrCreateDecryptionKey();

    return rawRows
      .map((row) => toChromeCookie(row, key))
      .filter((cookie): cookie is ChromeCookie => cookie !== null);
  }

  private async getOrCreateDecryptionKey(): Promise<Buffer> {
    if (this.decryptionKey) {
      return this.decryptionKey;
    }

    const safeStoragePassword = await getChromeSafeStoragePassword(this.options.browser ?? 'chrome');
    this.decryptionKey = deriveChromeCookieKey(safeStoragePassword);
    return this.decryptionKey;
  }
}

export async function resolveCookieDbPath(profilePath: string, explicitPath?: string): Promise<string> {
  if (explicitPath) {
    if (!(await fileExists(explicitPath))) {
      throw new Error(`Cookie DB does not exist at ${explicitPath}`);
    }
    return explicitPath;
  }

  for (const candidate of COOKIE_PATH_CANDIDATES) {
    const fullPath = join(profilePath, candidate);
    if (await fileExists(fullPath)) {
      return fullPath;
    }
  }

  throw new Error(
    `Could not find a Chrome cookie database in ${profilePath}. Checked ${COOKIE_PATH_CANDIDATES.join(', ')}.`
  );
}

async function readCookiesFromSqlite(cookieDbPath: string): Promise<RawChromeCookieRecord[]> {
  return await withTemporaryCopy(cookieDbPath, async (tempDbPath) => {
    const columns = await getCookieColumns(tempDbPath);
    const selectColumns = [
      'host_key',
      columns.has('top_frame_site_key') ? 'top_frame_site_key' : 'NULL AS top_frame_site_key',
      'name',
      'value',
      'hex(encrypted_value) AS encrypted_value_hex',
      'path',
      columns.has('expires_utc') ? 'expires_utc' : '0 AS expires_utc',
      columns.has('is_secure') ? 'is_secure' : '0 AS is_secure',
      columns.has('is_httponly') ? 'is_httponly' : '0 AS is_httponly',
      columns.has('has_expires') ? 'has_expires' : '0 AS has_expires',
      columns.has('is_persistent') ? 'is_persistent' : '0 AS is_persistent',
      columns.has('samesite') ? 'samesite' : 'NULL AS samesite',
      columns.has('source_scheme') ? 'source_scheme' : 'NULL AS source_scheme',
      columns.has('creation_utc') ? 'creation_utc' : 'NULL AS creation_utc',
      columns.has('last_access_utc') ? 'last_access_utc' : 'NULL AS last_access_utc'
    ].join(', ');

    const query = `SELECT ${selectColumns} FROM cookies;`;
    const output = await execFileText('sqlite3', ['-json', tempDbPath, query]);
    const parsed = output.trim() === '' ? [] : JSON.parse(output);
    if (!Array.isArray(parsed)) {
      throw new Error('Unexpected sqlite3 JSON output when reading Chrome cookies.');
    }

    return parsed as RawChromeCookieRecord[];
  });
}

async function getCookieColumns(cookieDbPath: string): Promise<Set<string>> {
  const output = await execFileText('sqlite3', ['-json', cookieDbPath, 'PRAGMA table_info(cookies);']);
  const parsed = output.trim() === '' ? [] : JSON.parse(output);
  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected sqlite3 JSON output when reading Chrome cookie schema.');
  }

  return new Set(
    parsed
      .map((entry) => (entry && typeof entry.name === 'string' ? entry.name : null))
      .filter((entry): entry is string => entry !== null)
  );
}

function toChromeCookie(row: RawChromeCookieRecord, key: Buffer): ChromeCookie | null {
  const domain = normalizeHost(row.host_key);
  if (!domain || !row.name) {
    return null;
  }

  const rawValue = row.value ?? '';
  const encryptedValueHex = row.encrypted_value_hex ?? '';
  let value = rawValue;
  if (!value && encryptedValueHex) {
    value = decryptChromeCookieValue(encryptedValueHex, key);
  }

  return {
    domain,
    topFrameSite: row.top_frame_site_key ?? null,
    name: row.name,
    value,
    path: normalizePath(row.path),
    secure: toBoolean(row.is_secure),
    httpOnly: toBoolean(row.is_httponly),
    hasExpires: toBoolean(row.has_expires),
    persistent: toBoolean(row.is_persistent),
    sameSite: row.samesite === null || row.samesite === undefined || row.samesite === '' ? null : Number(row.samesite),
    sourceScheme:
      row.source_scheme === null || row.source_scheme === undefined || row.source_scheme === ''
        ? null
        : Number(row.source_scheme),
    creationDate: chromeTimeToDate(row.creation_utc),
    lastAccessDate: chromeTimeToDate(row.last_access_utc),
    expiresAt: chromeTimeToDate(row.expires_utc),
    session: !toBoolean(row.has_expires) || Number(row.expires_utc ?? 0) <= 0
  };
}

interface CookieMatchContext {
  hostname: string;
  requestPath: string;
  isHttps: boolean;
  now: Date;
  topFrameSite?: string;
}

function cookieMatchesUrl(cookie: ChromeCookie, context: CookieMatchContext): boolean {
  if (cookie.expiresAt && cookie.expiresAt.getTime() <= context.now.getTime()) {
    return false;
  }

  if (cookie.secure && !context.isHttps) {
    return false;
  }

  if (!domainMatches(cookie.domain, context.hostname)) {
    return false;
  }

  if (!pathMatches(cookie.path, context.requestPath)) {
    return false;
  }

  if (cookie.topFrameSite) {
    if (!context.topFrameSite) {
      return false;
    }

    if (normalizeHost(cookie.topFrameSite) !== normalizeHost(context.topFrameSite)) {
      return false;
    }
  }

  return true;
}

function domainMatches(cookieDomain: string, hostname: string): boolean {
  const normalizedCookieDomain = normalizeHost(cookieDomain);
  const bareCookieDomain = stripLeadingDot(normalizedCookieDomain);
  if (normalizedCookieDomain === hostname || bareCookieDomain === hostname) {
    return true;
  }

  return hostname.endsWith(`.${bareCookieDomain}`);
}

function pathMatches(cookiePath: string, requestPath: string): boolean {
  if (cookiePath === '/') {
    return true;
  }

  if (requestPath === cookiePath) {
    return true;
  }

  if (!requestPath.startsWith(cookiePath)) {
    return false;
  }

  if (cookiePath.endsWith('/')) {
    return true;
  }

  return requestPath.charAt(cookiePath.length) === '/';
}

function normalizePath(pathname: string | null | undefined): string {
  if (!pathname || pathname === '') {
    return '/';
  }

  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

function compareCookiesForHeaderOrder(left: ChromeCookie, right: ChromeCookie): number {
  if (left.path.length !== right.path.length) {
    return right.path.length - left.path.length;
  }

  const leftTime = left.creationDate?.getTime() ?? 0;
  const rightTime = right.creationDate?.getTime() ?? 0;
  return leftTime - rightTime;
}

function toBoolean(value: number | string | null | undefined): boolean {
  return Number(value ?? 0) === 1;
}
