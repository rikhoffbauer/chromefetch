---
editUrl: false
next: false
prev: false
title: ChromeCookieJar
slug: 0.1.x/reference/generated/classes/chromecookiejar
---

Defined in: [chrome/jar.ts:10](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L10)

## Constructors

### Constructor

> **new ChromeCookieJar**(`store`, `options?`): `ChromeCookieJar`

Defined in: [chrome/jar.ts:15](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L15)

#### Parameters

##### store

[`ChromeCookieStore`](/0.1.x/reference/generated/classes/chromecookiestore/)

##### options?

`ApplySetCookieOptions` = `{}`

#### Returns

`ChromeCookieJar`

## Methods

### getCookieHeader()

> **getCookieHeader**(`url`, `options?`): `Promise`\<`string`>

Defined in: [chrome/jar.ts:42](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L42)

#### Parameters

##### url

`string` | `URL`

##### options?

[`CookieMatchOptions`](/0.1.x/reference/generated/interfaces/cookiematchoptions/) = `{}`

#### Returns

`Promise`\<`string`>

***

### getCookies()

> **getCookies**(): `Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

Defined in: [chrome/jar.ts:25](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L25)

#### Returns

`Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

***

### getMatchingCookies()

> **getMatchingCookies**(`url`, `options?`): `Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

Defined in: [chrome/jar.ts:31](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L31)

#### Parameters

##### url

`string` | `URL`

##### options?

[`CookieMatchOptions`](/0.1.x/reference/generated/interfaces/cookiematchoptions/) = `{}`

#### Returns

`Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

***

### refreshFromProfile()

> **refreshFromProfile**(): `Promise`\<`void`>

Defined in: [chrome/jar.ts:20](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L20)

#### Returns

`Promise`\<`void`>

***

### setCookie()

> **setCookie**(`setCookieHeader`, `requestUrl`, `options?`): `Promise`\<`void`>

Defined in: [chrome/jar.ts:53](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L53)

#### Parameters

##### setCookieHeader

`string`

##### requestUrl

`string` | `URL`

##### options?

`ApplySetCookieOptions` = `{}`

#### Returns

`Promise`\<`void`>

***

### updateFromResponse()

> **updateFromResponse**(`response`, `requestUrl?`, `options?`): `Promise`\<`void`>

Defined in: [chrome/jar.ts:68](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/jar.ts#L68)

#### Parameters

##### response

`Response`

##### requestUrl?

`string` | `URL`

##### options?

`ApplySetCookieOptions` = `{}`

#### Returns

`Promise`\<`void`>
