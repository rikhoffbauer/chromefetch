---
editUrl: false
next: false
prev: false
title: ChromeCookieStore
slug: 0.1.x/reference/generated/classes/chromecookiestore
---

Defined in: [chrome/cookies.ts:15](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L15)

## Constructors

### Constructor

> **new ChromeCookieStore**(`options`): `ChromeCookieStore`

Defined in: [chrome/cookies.ts:22](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L22)

#### Parameters

##### options

[`ChromeProfileOptions`](/0.1.x/reference/generated/interfaces/chromeprofileoptions/)

#### Returns

`ChromeCookieStore`

## Methods

### getCookieHeader()

> **getCookieHeader**(`url`, `options?`): `Promise`\<`string`>

Defined in: [chrome/cookies.ts:38](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L38)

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

Defined in: [chrome/cookies.ts:34](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L34)

#### Returns

`Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

***

### getMatchingCookies()

> **getMatchingCookies**(`url`, `options?`): `Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

Defined in: [chrome/cookies.ts:42](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L42)

#### Parameters

##### url

`string` | `URL`

##### options?

[`CookieMatchOptions`](/0.1.x/reference/generated/interfaces/cookiematchoptions/) = `{}`

#### Returns

`Promise`\<[`ChromeCookie`](/0.1.x/reference/generated/interfaces/chromecookie/)\[]>

***

### refresh()

> **refresh**(): `Promise`\<`void`>

Defined in: [chrome/cookies.ts:30](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/chrome/cookies.ts#L30)

#### Returns

`Promise`\<`void`>
