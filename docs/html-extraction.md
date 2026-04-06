# HTML extraction coverage

## Default extractors

### Next.js

- `script#__NEXT_DATA__`
- `self.__next_f.push(...)` flight chunk detection

### Remix

- `window.__remixContext = ...`

### React Router

- `window.__staticRouterHydrationData = ...`
- `window.__reactRouterHydrationData = ...`

### Redux

- `window.__PRELOADED_STATE__ = ...`
- `window.__INITIAL_STATE__ = ...`

### Apollo

- `window.__APOLLO_STATE__ = ...`

### Nuxt

- `window.__NUXT__ = ...`

### MobX

- `window.__mobxGlobals = ...`
- generic script-content mobx detection

### SvelteKit

- `window.__SVELTEKIT_DATA__ = ...`

### Generic JSON payloads

- `application/json`
- `application/ld+json`

## Important limitation

The inspector does not execute JavaScript.

That means:

- strict JSON payloads are parsed,
- balanced object/array literals are recovered where possible,
- arbitrary computed state is not evaluated.

This is intentional. The library is for deterministic extraction, not page execution.
