---
editUrl: false
next: false
prev: false
title: "CreateChromeProfileFetchOptions"
---

Defined in: [types.ts:63](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L63)

## Extends

- [`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/)

## Properties

### browser?

> `optional` **browser?**: [`SupportedBrowser`](/reference/generated/type-aliases/supportedbrowser/)

Defined in: [types.ts:9](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L9)

Browser flavor controls the keychain lookup name. Defaults to chrome.

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`browser`](/reference/generated/interfaces/chromeprofileoptions/#browser)

***

### captureSetCookieHeaders?

> `optional` **captureSetCookieHeaders?**: `boolean`

Defined in: [types.ts:72](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L72)

When true, updates the in-memory cookie jar from Set-Cookie response headers. Defaults to true.

***

### cookieDbPath?

> `optional` **cookieDbPath?**: `string`

Defined in: [types.ts:11](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L11)

Override the cookie DB path when the profile uses a non-standard layout.

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`cookieDbPath`](/reference/generated/interfaces/chromeprofileoptions/#cookiedbpath)

***

### fetchImpl?

> `optional` **fetchImpl?**: *typeof* `fetch`

Defined in: [types.ts:17](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L17)

Injected fetch implementation for tests or offline stubs. Defaults to global fetch.

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`fetchImpl`](/reference/generated/interfaces/chromeprofileoptions/#fetchimpl)

***

### mergeWithExistingCookieHeader?

> `optional` **mergeWithExistingCookieHeader?**: `boolean`

Defined in: [types.ts:68](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L68)

When true, merges cookies with an existing Cookie header instead of respecting the explicit header.
Defaults to false.

***

### profilePath

> **profilePath**: `string`

Defined in: [types.ts:7](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L7)

Absolute path to the Chrome profile directory, e.g. ~/Library/Application Support/Google/Chrome/Default

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`profilePath`](/reference/generated/interfaces/chromeprofileoptions/#profilepath)

***

### reloadCookiesOnEachRequest?

> `optional` **reloadCookiesOnEachRequest?**: `boolean`

Defined in: [types.ts:15](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L15)

Reload cookies before every request. Defaults to false.

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`reloadCookiesOnEachRequest`](/reference/generated/interfaces/chromeprofileoptions/#reloadcookiesoneachrequest)

***

### topFrameSite?

> `optional` **topFrameSite?**: `string`

Defined in: [types.ts:13](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L13)

Optional top-frame site for partitioned cookie filtering.

#### Inherited from

[`ChromeProfileOptions`](/reference/generated/interfaces/chromeprofileoptions/).[`topFrameSite`](/reference/generated/interfaces/chromeprofileoptions/#topframesite)
