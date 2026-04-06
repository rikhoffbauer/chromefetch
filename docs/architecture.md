# Architecture

## Goal

Provide a small, inspectable library for:

1. cookie-backed HTTP requests using a real Chrome profile on macOS, and
2. deterministic extraction of framework/app state from HTML.

## Design choices

### 1. macOS-only honesty

The library intentionally targets macOS cookie decryption only. No fake cross-platform support, no silent shell fallback, no pretending Windows/Linux work.

### 2. `sqlite3` CLI instead of a JS SQLite dependency

The cookie DB is read by copying the SQLite file to a temporary directory and querying it with the system `sqlite3` CLI.

Why:

- works in Bun and Node without a runtime-specific SQLite package,
- avoids native addon complexity beyond `keytar`,
- handles the common “browser keeps the DB open” problem by reading a temp copy.

### 3. `keytar` for Keychain access

The safe-storage password is read through `keytar`, per the user requirement.

Why:

- straightforward API,
- uses the OS keychain rather than shelling out to `security`,
- keeps the code path explicit and testable.

### 4. fetch abstraction

The fetch wrapper accepts an injected `fetchImpl`.

Why:

- lets tests run without network access,
- keeps internet-facing behavior swappable for stubs,
- matches the “real implementation vs stub” requirement for offline development.

### 5. regex-based HTML extraction instead of DOM emulation

The HTML inspector extracts script tags and common global assignments directly from raw HTML.

Why:

- no extra parser dependency required,
- works in Bun and Node with zero runtime packages,
- enough for the concrete targets here: hydration blobs and JSON scripts.

Trade-off:

- not a general browser-grade DOM parser,
- biased toward structured script payload extraction rather than arbitrary selector queries.

### 6. mtime-based cookie cache

The cookie store caches decrypted cookies and invalidates that cache when the cookie SQLite file modification time changes.

Why:

- avoids stale cookie state during long-lived use,
- avoids re-reading and re-decrypting on every request,
- keeps behavior deterministic and easy to reason about.

## Module layout

```text
src/
  chrome/
    cookies.ts      Cookie DB resolution, sqlite reads, matching rules, cache invalidation
    decrypt.ts      macOS Chrome AES-CBC cookie decryption
    keychain.ts     keytar-based Keychain lookup
  html/
    parser.ts       script/json/assignment extraction primitives
    extractors/     framework-specific detectors
    index.ts        public HTML inspection API
  fetch.ts          fetch wrapper that injects Cookie headers
  types.ts          public types
  utils.ts          temp-copy, exec, time conversion helpers
```

## Cookie flow

```text
profilePath
  -> resolve cookie DB path
  -> stat cookie DB for mtime
  -> copy DB to temp dir
  -> query with sqlite3 -json
  -> load keychain password via keytar
  -> derive AES key
  -> decrypt encrypted_value when value is empty
  -> strip optional domain-hash prefix from plaintext
  -> normalize cookie records
  -> match cookies against request URL
  -> join into Cookie header
  -> call underlying fetch
```

## HTML extraction flow

```text
raw HTML
  -> extract <script> tags
  -> parse JSON-bearing scripts
  -> find known global assignments
  -> run extractor plugins
  -> return structured detection result
```
