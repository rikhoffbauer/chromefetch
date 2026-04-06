import { stat } from 'node:fs/promises';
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
  private cachedCookieDbPath: string | null = null;
  private cookieDbMtimeMs: number | null = null;
  private decryptionKey: Buffer | null = null;

  public constructor(options: ChromeProfileOptions) {
    this.options = {
      browser: 'chrome',
      reloadCookiesOnEachRequest: false,
      ...options
    };
  }

  public async refresh(): Promise<void> {
    await this.loadCookies(true);
  }

  public async getCookies(): Promise<ChromeCookie[]> {
    return await this.loadCookies(this.options.reloadCookiesOnEachRequest);
  }

  public async getCookieHeader(url: URL | string, options: CookieMatchOptions = {}): Promise<string> {
    return buildCookieHeader(await this.getCookies(), url, options);
  }

  public async getMatchingCookies(url: URL | string, options: CookieMatchOptions = {}): Promise<ChromeCookie[]> {
    return matchChromeCookies(await this.getCookies(), url, options);
  }

  protected async loadCookies(forceReload = false): Promise<ChromeCookie[]> {
    const cookieDbPath = await this.getCookieDbPath();
    const nextMtimeMs = await getFileMtimeMs(cookieDbPath);

    if (!forceReload && this.cookies !== null && this.cookieDbMtimeMs === nextMtimeMs) {
      return this.cookies;
    }

    const rawRows = await readCookiesFromSqlite(cookieDbPath);
    const key = await this.getOrCreateDecryptionKey();

    this.cookies = rawRows
      .map((row) => toChromeCookie(row, key))
      .filter((cookie): cookie is ChromeCookie => cookie !== null);
    this.cookieDbMtimeMs = nextMtimeMs;

    return this.cookies;
  }

  protected async getCookieDbPath(): Promise<string> {
    if (this.cachedCookieDbPath !== null) {
      return this.cachedCookieDbPath;
    }

    this.cachedCookieDbPath = await resolveCookieDbPath(this.options.profilePath, this.options.cookieDbPath);
    return this.cachedCookieDbPath;
  }

  protected async getOrCreateDecryptionKey(): Promise<Buffer> {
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

export function matchChromeCookies(
  cookies: ChromeCookie[],
  url: URL | string,
  options: CookieMatchOptions = {}
): ChromeCookie[] {
  const target = typeof url === 'string' ? new URL(url) : url;
  const now = options.now ?? new Date();
  const hostname = normalizeHost(target.hostname);
  const isHttps = target.protocol === 'https:';
  const requestPath = normalizePath(target.pathname);
  const topFrameSite = options.topFrameSite;

  return cookies
    .filter((cookie) => cookieMatchesUrl(cookie, { hostname, requestPath, isHttps, now, topFrameSite }))
    .sort(compareCookiesForHeaderOrder);
}

export function buildCookieHeader(cookies: ChromeCookie[], url: URL | string, options: CookieMatchOptions = {}): string {
  return matchChromeCookies(cookies, url, options)
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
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
  const normalizedHostKey = normalizeHost(row.host_key);
  const domain = normalizedHostKey;
  if (!domain || !row.name) {
    return null;
  }

  const rawValue = row.value ?? '';
  const encryptedValueHex = row.encrypted_value_hex ?? '';
  let value = rawValue;
  if (!value && encryptedValueHex) {
    value = decryptChromeCookieValue(encryptedValueHex, key, row.host_key);
  }

  return {
    domain,
    hostOnly: !String(row.host_key).trim().startsWith('.'),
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

async function getFileMtimeMs(path: string): Promise<number> {
  return (await stat(path)).mtimeMs;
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

  if (!domainMatches(cookie, context.hostname)) {
    return false;
  }

  if (!pathMatches(cookie.path, context.requestPath)) {
    return false;
  }

  if (cookie.topFrameSite) {
    if (!context.topFrameSite) {
      return false;
    }

    if (normalizeSiteForComparison(cookie.topFrameSite) !== normalizeSiteForComparison(context.topFrameSite)) {
      return false;
    }
  }

  return true;
}

function domainMatches(cookie: ChromeCookie, hostname: string): boolean {
  const normalizedCookieDomain = normalizeHost(cookie.domain);
  const bareCookieDomain = stripLeadingDot(normalizedCookieDomain);

  if (cookie.hostOnly) {
    return hostname === bareCookieDomain;
  }

  if (hostname === bareCookieDomain) {
    return true;
  }

  return hostname.endsWith(`.${bareCookieDomain}`);
}

function pathMatches(cookiePath: string, requestPath: string): boolean {
  if (requestPath === cookiePath) {
    return true;
  }

  if (!requestPath.startsWith(cookiePath)) {
    return false;
  }

  if (cookiePath.endsWith('/')) {
    return true;
  }

  return requestPath[cookiePath.length] === '/';
}

function compareCookiesForHeaderOrder(left: ChromeCookie, right: ChromeCookie): number {
  const byPathLength = right.path.length - left.path.length;
  if (byPathLength !== 0) {
    return byPathLength;
  }

  const leftCreation = left.creationDate?.getTime() ?? 0;
  const rightCreation = right.creationDate?.getTime() ?? 0;
  return leftCreation - rightCreation;
}

function normalizePath(pathname: string): string {
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

function normalizeSiteForComparison(value: string): string {
  try {
    return new URL(value).origin.toLowerCase();
  } catch {
    return normalizeHost(value);
  }
}

function toBoolean(value: number | string | null | undefined): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value !== 0;
  }

  if (typeof value === 'string') {
    return value !== '' && value !== '0';
  }

  return false;
}
