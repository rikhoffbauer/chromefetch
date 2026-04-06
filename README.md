# chrome-profile-fetch

macOS-only TypeScript library for two related jobs:

1. create a `fetch`-compatible function that sends cookies from a given Google Chrome profile, and
2. extract app/framework state from raw HTML without needing a browser runtime.

It targets both **Bun** and **Node.js**.

## What it does

- Reads Chrome cookies from a provided profile directory.
- Decrypts cookie values on macOS using the Chrome safe-storage password from the Keychain via `keytar`.
- Filters cookies by domain, path, `Secure`, expiry, and optional partition top-frame site.
- Exposes a `fetch` wrapper that injects the correct `Cookie` header.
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
bun run build
bun test
bun run test:node
```

## Finding the profile path

Open `chrome://version` in Chrome and copy **Profile Path**. Chromium's own docs say the Profile Path field gives the profile directory, and the user data directory is its parent. citeturn4search2

Typical macOS example:

```text
/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default
```

The cookie database is commonly found in the profile as either `Network/Cookies` or `Cookies`; this library checks both so it works across the older and newer layouts. Chromium documents that profile data such as cookies lives under the user data/profile directories, and recent Chrome installs commonly place the cookie DB under `Network/Cookies`. citeturn4search2turn4search4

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
- `refreshCookies()`
- `getCookieHeader(url)`

Important options:

- `profilePath`: absolute Chrome profile path.
- `browser`: `'chrome' | 'chromium'`, default `'chrome'`.
- `cookieDbPath`: override DB location.
- `topFrameSite`: optional top-frame site used for partitioned cookies.
- `reloadCookiesOnEachRequest`: reloads from disk every request.
- `fetchImpl`: injected fetch for testing or offline stubs.
- `mergeWithExistingCookieHeader`: merge instead of respecting an explicit caller-provided `Cookie` header.

### `ChromeCookieStore`

Low-level cookie API.

```ts
import { ChromeCookieStore } from 'chrome-profile-fetch';

const store = new ChromeCookieStore({
  profilePath: '/Users/rikhoffbauer/Library/Application Support/Google/Chrome/Default'
});

await store.refresh();
const cookies = await store.getMatchingCookies('https://example.com/app');
const header = await store.getCookieHeader('https://example.com/app');
```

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

Chromium's macOS OSCrypt code derives the key from the Keychain password with PBKDF2, salt `saltysalt`, 1003 iterations, AES-128, and a `v10` ciphertext prefix. Chromium's macOS keychain password code also uses the default service/account names `Chrome Safe Storage` and `Chrome` for branded Chrome builds. This library follows that model and reads the password through `keytar`. citeturn1search0turn1search2turn0search0

## Caveats

- Chrome may not flush the newest cookie changes to disk immediately if the browser is actively running.
- This library only sends cookies. It does not impersonate Chrome TLS fingerprints, client hints, or browser execution semantics.
- Some framework payloads are strict JSON and parse cleanly; others are only detected and returned as raw literals.
- `keytar` is a native package. In Bun, this depends on Bun's Node-API compatibility for the installed `keytar` build.

## Examples

See:

- `examples/fetch-with-profile.ts`
- `examples/inspect-html.ts`

## Docs

- `docs/architecture.md`
- `docs/api.md`
- `docs/html-extraction.md`
