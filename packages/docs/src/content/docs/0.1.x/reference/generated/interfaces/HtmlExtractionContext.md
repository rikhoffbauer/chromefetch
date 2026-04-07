---
editUrl: false
next: false
prev: false
title: HtmlExtractionContext
slug: 0.1.x/reference/generated/interfaces/htmlextractioncontext
---

Defined in: [types.ts:112](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L112)

## Properties

### assignments

> **assignments**: [`AssignmentExtraction`](/0.1.x/reference/generated/interfaces/assignmentextraction/)\[]

Defined in: [types.ts:118](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L118)

***

### html

> **html**: `string`

Defined in: [types.ts:113](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L113)

***

### jsonLd

> **jsonLd**: [`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/)\[]

Defined in: [types.ts:117](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L117)

***

### jsonScripts

> **jsonScripts**: [`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/)\[]

Defined in: [types.ts:116](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L116)

***

### scripts

> **scripts**: [`ScriptTag`](/0.1.x/reference/generated/interfaces/scripttag/)\[]

Defined in: [types.ts:115](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L115)

***

### title?

> `optional` **title?**: `string`

Defined in: [types.ts:114](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L114)

## Methods

### findAssignment()

> **findAssignment**(`globalName`): [`AssignmentExtraction`](/0.1.x/reference/generated/interfaces/assignmentextraction/) | `undefined`

Defined in: [types.ts:119](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L119)

#### Parameters

##### globalName

`string`

#### Returns

[`AssignmentExtraction`](/0.1.x/reference/generated/interfaces/assignmentextraction/) | `undefined`

***

### findJsonScriptById()

> **findJsonScriptById**(`id`): [`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/) | `undefined`

Defined in: [types.ts:120](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L120)

#### Parameters

##### id

`string`

#### Returns

[`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/) | `undefined`

***

### findJsonScriptsByType()

> **findJsonScriptsByType**(`type`): [`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/)\[]

Defined in: [types.ts:121](https://github.com/rikhoffbauer/chromefetch/blob/b74fe58d4ec090bc88d1e4b8814f8f35410745e6/packages/chrome-profile-fetch/src/types.ts#L121)

#### Parameters

##### type

`string`

#### Returns

[`JsonScriptPayload`](/0.1.x/reference/generated/interfaces/jsonscriptpayload/)\[]
