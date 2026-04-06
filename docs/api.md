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
}
```

### Returned helpers

- `cookieStore: ChromeCookieStore`
- `refreshCookies(): Promise<void>`
- `getCookieHeader(url: string | URL): Promise<string>`

## `ChromeCookieStore`

### Constructor

```ts
new ChromeCookieStore(options: ChromeProfileOptions)
```

### Methods

- `refresh()` reloads cookies from disk.
- `getCookies()` returns the cached or freshly loaded cookies.
- `getMatchingCookies(url, options?)` returns filtered cookies for a URL.
- `getCookieHeader(url, options?)` returns a serialized `Cookie` header string.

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
