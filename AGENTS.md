# AGENTS.md

## Cursor Cloud specific instructions

### Overview

This is a multi-chain crypto wallet browser extension built with WXT + React + TypeScript + Vite. It is a purely client-side application with no backend, database, or environment variables. All blockchain RPC endpoints are public and hardcoded.

### Key commands

See `README.md` for the standard workflow. In brief:

- **Install**: `pnpm install`
- **Dev server**: `pnpm dev` (Chrome) / `pnpm dev:firefox` (Firefox)
- **Type-check**: `pnpm compile` (note: there is a pre-existing TS error in `src/core/password.ts` related to `Uint8Array` type compatibility with TS 5.x)
- **Build**: `pnpm build`

There is no lint script or test framework configured in this project.

### Running the extension

`pnpm dev` starts the WXT dev server and automatically opens a Chromium instance with the extension loaded in developer mode. The extension output goes to `.output/chrome-mv3-dev/`.

### Gotchas

- **Do not manually reload the extension** from `chrome://extensions` while the WXT dev server is running. This breaks the WebSocket hot-reload connection and causes CSP errors that prevent the popup from working. If the extension gets into a broken state, stop the dev server, close Chrome, and run `pnpm dev` again for a fresh instance.
- **pnpm v10 blocks build scripts by default**. After `pnpm install`, you may see warnings about ignored build scripts for `esbuild`, `bufferutil`, `protobufjs`, etc. The dev server still works despite these warnings. If esbuild binary issues occur, run `node node_modules/.pnpm/esbuild@*/node_modules/esbuild/install.js` manually.
- The `@trustwallet/wallet-core` WASM binary is fetched from `cdn.jsdelivr.net` at runtime (first load, then cached in IndexedDB). Internet access is required for the first wallet creation.
