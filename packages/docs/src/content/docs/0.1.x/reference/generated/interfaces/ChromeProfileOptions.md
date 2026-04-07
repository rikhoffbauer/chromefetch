---
editUrl: false
next: false
prev: false
title: ChromeProfileOptions
slug: 0.1.x/reference/generated/interfaces/chromeprofileoptions
---

Defined in: [types.ts:5](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L5)

## Extended by

* [`CreateChromeProfileFetchOptions`](/0.1.x/reference/generated/interfaces/createchromeprofilefetchoptions/)

## Properties

### browser?

> `optional` **browser?**: [`SupportedBrowser`](/0.1.x/reference/generated/type-aliases/supportedbrowser/)

Defined in: [types.ts:9](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L9)

Browser flavor controls the keychain lookup name. Defaults to chrome.

***

### cookieDbPath?

> `optional` **cookieDbPath?**: `string`

Defined in: [types.ts:11](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L11)

Override the cookie DB path when the profile uses a non-standard layout.

***

### fetchImpl?

> `optional` **fetchImpl?**: *typeof* `fetch`

Defined in: [types.ts:17](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L17)

Injected fetch implementation for tests or offline stubs. Defaults to global fetch.

***

### profilePath

> **profilePath**: `string`

Defined in: [types.ts:7](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L7)

Absolute path to the Chrome profile directory, e.g. ~/Library/Application Support/Google/Chrome/Default

***

### reloadCookiesOnEachRequest?

> `optional` **reloadCookiesOnEachRequest?**: `boolean`

Defined in: [types.ts:15](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L15)

Reload cookies before every request. Defaults to false.

***

### topFrameSite?

> `optional` **topFrameSite?**: `string`

Defined in: [types.ts:13](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L13)

Optional top-frame site for partitioned cookie filtering.
