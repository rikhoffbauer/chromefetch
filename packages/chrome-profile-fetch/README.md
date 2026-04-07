# chrome-profile-fetch

macOS-only TypeScript library for two related jobs:

1. create a `fetch`-compatible function that sends cookies from a given Google Chrome profile, and
2. extract app/framework state from raw HTML without needing a browser runtime.

It targets both **Bun** and **Node.js**.

## What it does

- Reads Chrome cookies from a provided profile directory.
- Decrypts cookie values on macOS using the Chrome safe-storage password from the Keychain via `keytar`.
- Filters cookies by domain, path, `Secure`, expiry, host-only scoping, and optional partition top-frame site.
- Exposes a `fetch` wrapper that injects the correct `Cookie` header.
- Seeds an in-memory cookie jar from the Chrome profile and updates it from response `Set-Cookie` headers by default.
- Reloads cookies automatically when the SQLite DB mtime changes, without forcing a full reload on every request.
- Inspects HTML and extracts common hydration/state payloads for:
  - Next.js
  - Remix
  - React Router hydration data
  - Redux preloaded state
  - Apollo cache state
  - Nuxt
  - MobX globals
  - SvelteKit
  - JSON-LD and generic `application/json` scripts

## Non-goals

- Windows or Linux cookie decryption.
- Live browser protocol integration.
- Executing arbitrary page JavaScript to recover app state.
- Perfect recovery of every framework's private hydration format.

## Install

```bash
bun add chrome-profile-fetch keytar
```

Or with npm:

```bash
npm install chrome-profile-fetch keytar
```

## Build and test

```bash
npm run build
npm test
npm run test:node
```

With Bun:

```bash
bun run build
bun test
bun run test:node
```

## Finding the profile path

Open `chrome://version` in Chrome and copy **Profile Path**.

Typical macOS example:

```text
/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default
```

The cookie database is commonly found in the profile as either `Network/Cookies` or `Cookies`; this library checks both so it works across the older and newer layouts.

## Quick start: cookie-aware fetch

```ts
import { createChromeProfileFetch } from 'chrome-profile-fetch';

const chromeFetch = createChromeProfileFetch({
  profilePath: '/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default'
});

const response = await chromeFetch('https://example.com/account');
const html = await response.text();
```

### With partitioned cookies

```ts
import { createChromeProfileFetch } from 'chrome-profile-fetch';

const chromeFetch = createChromeProfileFetch({
  profilePath: '/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default',
  topFrameSite: 'https://app.example.com'
});
```

## Quick start: inspect HTML

```ts
import { inspectHtml } from 'chrome-profile-fetch';

const result = inspectHtml(html);

console.log(result.detections.next);
console.log(result.detections.remix);
console.log(result.jsonLd);
```

## API

### `createChromeProfileFetch(options)`

Returns a `fetch`-compatible function with extra helpers:

- `cookieStore`
- `cookieJar`
- `refreshCookies()`
- `getCookieHeader(url)`
- `applyResponseCookies(response, requestUrl?)`

Important options:

- `profilePath`: absolute Chrome profile path.
- `browser`: `'chrome' | 'chromium'`, default `'chrome'`.
- `cookieDbPath`: override DB location.
- `topFrameSite`: optional top-frame site used for partitioned cookies.
- `reloadCookiesOnEachRequest`: bypasses mtime caching and reloads from disk every request.
- `fetchImpl`: injected fetch for testing or offline stubs.
- `mergeWithExistingCookieHeader`: merge instead of respecting an explicit caller-provided `Cookie` header.
- `captureSetCookieHeaders`: when true (default), fold `Set-Cookie` response headers back into the in-memory jar for later requests.

### `ChromeCookieStore`

Low-level cookie API backed by Chrome's SQLite database.

```ts
import { ChromeCookieStore } from 'chrome-profile-fetch';

const store = new ChromeCookieStore({
  profilePath: '/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default'
});

await store.refresh();
const cookies = await store.getMatchingCookies('https://example.com/app');
const header = await store.getCookieHeader('https://example.com/app');
```

### `ChromeCookieJar`

Mutable in-memory jar initialized from `ChromeCookieStore` and then updated from response `Set-Cookie` headers.

```ts
import { ChromeCookieJar, ChromeCookieStore } from 'chrome-profile-fetch';

const store = new ChromeCookieStore({
  profilePath: '/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default'
});
const jar = new ChromeCookieJar(store);

const initialHeader = await jar.getCookieHeader('https://example.com/app');
await jar.updateFromResponse(response, 'https://example.com/app');
const nextHeader = await jar.getCookieHeader('https://example.com/app');
```

`createChromeProfileFetch()` uses this jar internally, so cookies set by one response can be sent on later requests even before Chrome flushes them back to disk.

### `inspectHtml(html, options?)`

Returns a structured analysis object with:

- `title`
- `scripts`
- `jsonScripts`
- `jsonLd`
- `assignments`
- `detections`

The default extractors cover the common hydration/state globals listed above. You can also pass custom extractors.

## macOS decryption details

Chrome on macOS stores encrypted cookies using the Keychain-derived safe-storage password and the legacy `v10` AES-CBC format. Some rows also prepend a SHA-256 hash of the cookie host before the real plaintext; this library strips that prefix when present.

## Caveats

- Chrome may not flush the newest cookie changes to disk immediately if the browser is actively running.
- The in-memory jar only sees `Set-Cookie` headers visible to the runtime's fetch implementation. Redirect intermediates that are fully hidden by automatic redirect handling cannot be captured.
- This library only sends cookies. It does not impersonate Chrome TLS fingerprints, client hints, or browser execution semantics.
- Some framework payloads are strict JSON and parse cleanly; others are only detected and returned as raw literals.
- `keytar` is a native package. In Bun, this depends on Bun's Node-API compatibility for the installed `keytar` build.

## Examples

See:

- `examples/fetch-with-profile.ts`
- `examples/inspect-html.ts`

## Docs

- `../docs`
- `../docs/src/content/docs/guides/architecture.mdx`
- `../docs/src/content/docs/reference/api.mdx`
- `../docs/src/content/docs/guides/html-extraction.mdx`
