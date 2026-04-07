# chromefetch

This repository is now a Bun workspace monorepo.

## Workspace layout

- `packages/chrome-profile-fetch` - the published library package.
- `packages/docs` - the Starlight documentation site generator package.

## Commands

Run these from the repository root:

```bash
bun install
bun run build
bun run build:docs
bun run test
bun run test:bun
bun run test:node
bun run check
bun run check:docs
bun run docs:dev
bun run docs:preview
```

## Package docs

The library README lives here:

- `packages/chrome-profile-fetch/README.md`

The documentation site source lives here:

- `packages/docs`
- `packages/docs/src/content/docs`
