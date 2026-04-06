export type FetchLike = typeof fetch;

export type SupportedBrowser = 'chrome' | 'chromium';

export interface ChromeProfileOptions {
  /** Absolute path to the Chrome profile directory, e.g. ~/Library/Application Support/Google/Chrome/Default */
  profilePath: string;
  /** Browser flavor controls the keychain lookup name. Defaults to chrome. */
  browser?: SupportedBrowser;
  /** Override the cookie DB path when the profile uses a non-standard layout. */
  cookieDbPath?: string;
  /** Optional top-frame site for partitioned cookie filtering. */
  topFrameSite?: string;
  /** Reload cookies before every request. Defaults to false. */
  reloadCookiesOnEachRequest?: boolean;
  /** Injected fetch implementation for tests or offline stubs. Defaults to global fetch. */
  fetchImpl?: FetchLike;
}

export interface RawChromeCookieRecord {
  host_key: string;
  top_frame_site_key?: string | null;
  name: string;
  value?: string | null;
  encrypted_value_hex?: string | null;
  path: string;
  expires_utc?: number | string | null;
  is_secure?: number | string | null;
  is_httponly?: number | string | null;
  has_expires?: number | string | null;
  is_persistent?: number | string | null;
  samesite?: number | string | null;
  source_scheme?: number | string | null;
  creation_utc?: number | string | null;
  last_access_utc?: number | string | null;
}

export interface ChromeCookie {
  domain: string;
  /** True when the cookie was set without a Domain attribute and must only match the exact host. */
  hostOnly: boolean;
  topFrameSite?: string | null;
  name: string;
  value: string;
  path: string;
  secure: boolean;
  httpOnly: boolean;
  hasExpires: boolean;
  persistent: boolean;
  sameSite?: number | null;
  sourceScheme?: number | null;
  creationDate?: Date | null;
  lastAccessDate?: Date | null;
  expiresAt?: Date | null;
  session: boolean;
}

export interface CookieMatchOptions {
  topFrameSite?: string;
  now?: Date;
}

export interface CreateChromeProfileFetchOptions extends ChromeProfileOptions {
  /**
   * When true, merges cookies with an existing Cookie header instead of respecting the explicit header.
   * Defaults to false.
   */
  mergeWithExistingCookieHeader?: boolean;
  /**
   * When true, updates the in-memory cookie jar from Set-Cookie response headers. Defaults to true.
   */
  captureSetCookieHeaders?: boolean;
}

export interface ScriptTag {
  index: number;
  attrs: Record<string, string | true>;
  content: string;
}

export interface JsonScriptPayload {
  scriptIndex: number;
  attrs: Record<string, string | true>;
  raw: string;
  data?: unknown;
  parseError?: string;
}

export interface AssignmentExtraction {
  scriptIndex: number;
  globalName: string;
  raw: string;
  data?: unknown;
  parseError?: string;
}

export interface HtmlInspectionResult {
  htmlLength: number;
  title?: string;
  scripts: ScriptTag[];
  jsonScripts: JsonScriptPayload[];
  jsonLd: JsonScriptPayload[];
  assignments: AssignmentExtraction[];
  detections: Record<string, unknown>;
}

export interface HtmlExtractor<T = unknown> {
  name: string;
  extract(document: HtmlExtractionContext): T | undefined;
}

export interface HtmlExtractionContext {
  html: string;
  title?: string;
  scripts: ScriptTag[];
  jsonScripts: JsonScriptPayload[];
  jsonLd: JsonScriptPayload[];
  assignments: AssignmentExtraction[];
  findAssignment(globalName: string): AssignmentExtraction | undefined;
  findJsonScriptById(id: string): JsonScriptPayload | undefined;
  findJsonScriptsByType(type: string): JsonScriptPayload[];
}
