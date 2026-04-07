# API reference

## `createChromeProfileFetch(options)`

Creates a `fetch`-compatible function.

### Signature

```ts
function createChromeProfileFetch(options: CreateChromeProfileFetchOptions): ChromeProfileFetch;
```

### Key options

```ts
interface CreateChromeProfileFetchOptions {
  profilePath: string;
  browser?: 'chrome' | 'chromium';
  cookieDbPath?: string;
  topFrameSite?: string;
  reloadCookiesOnEachRequest?: boolean;
  fetchImpl?: typeof fetch;
  mergeWithExistingCookieHeader?: boolean;
  captureSetCookieHeaders?: boolean;
}
```

### Returned helpers

- `cookieStore: ChromeCookieStore`
- `cookieJar: ChromeCookieJar`
- `refreshCookies(): Promise<void>` resets the in-memory jar from the latest profile cookies.
- `getCookieHeader(url: string | URL): Promise<string>` resolves the current header from the mutable jar.
- `applyResponseCookies(response: Response, requestUrl?: string | URL): Promise<void>` folds visible `Set-Cookie` headers into the jar.

## `ChromeCookieStore`

Read-only-ish view over Chrome's on-disk cookie database.

### Constructor

```ts
new ChromeCookieStore(options: ChromeProfileOptions)
```

### Methods

- `refresh()` reloads cookies from disk and refreshes the mtime cache.
- `getCookies()` returns the cached or freshly loaded cookies.
- `getMatchingCookies(url, options?)` returns filtered cookies for a URL.
- `getCookieHeader(url, options?)` returns a serialized `Cookie` header string.

## `ChromeCookieJar`

Mutable in-memory cookie jar seeded from `ChromeCookieStore`.

### Constructor

```ts
new ChromeCookieJar(store: ChromeCookieStore, options?: { topFrameSite?: string })
```

### Methods

- `refreshFromProfile()` reseeds the jar from the underlying Chrome profile.
- `getCookies()` returns the current jar snapshot.
- `getMatchingCookies(url, options?)` returns filtered cookies for a URL.
- `getCookieHeader(url, options?)` returns a serialized `Cookie` header string.
- `setCookie(setCookieHeader, requestUrl, options?)` applies one `Set-Cookie` line.
- `updateFromResponse(response, requestUrl?, options?)` applies all visible `Set-Cookie` headers from a response.

## `inspectHtml(html, options?)`

### Signature

```ts
function inspectHtml(html: string, options?: InspectHtmlOptions): HtmlInspectionResult;
```

### Options

- `extractors?: HtmlExtractor[]`
- `assignmentNames?: string[]`

### Result

```ts
interface HtmlInspectionResult {
  htmlLength: number;
  title?: string;
  scripts: ScriptTag[];
  jsonScripts: JsonScriptPayload[];
  jsonLd: JsonScriptPayload[];
  assignments: AssignmentExtraction[];
  detections: Record<string, unknown>;
}
```

## Custom extractor example

```ts
import { inspectHtml, type HtmlExtractor } from 'chrome-profile-fetch';

const extractor: HtmlExtractor = {
  name: 'my-app',
  extract(context) {
    const state = context.findAssignment('__MY_APP_STATE__');
    return state?.data;
  }
};

const result = inspectHtml(html, {
  extractors: [extractor]
});
```
