# Change Log

## 2.0.0

### Major Changes

- f99aa24: Rename ESLint configs and migrate to ESLint 9 flat config:
  - `@dhruv-m-patel/eslint-config-base` → `@dhruv-m-patel/eslint-config-core` (1.0.0)
  - `@dhruv-m-patel/eslint-config-react` → `@dhruv-m-patel/eslint-config-web` (1.0.0)

  Both packages are now ESM and ship ESLint 9 flat config (default-export an array). They no longer extend Airbnb (not yet flat-config compatible) — replaced with `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`. Web extends core with `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`.

  Consumer migration: replace `@dhruv-m-patel/eslint-config-base` devDep with `@dhruv-m-patel/eslint-config-core` (or `-web` for React projects), bump to `eslint@^9`, and replace `.eslintrc` with `eslint.config.js` re-exporting the workspace package.

- a4fe648: Rewrite on Vite SSR. Drops Webpack 4 entirely.

  Public API:
  - `configureApp(options: WebAppOptions): express.Application` — synchronously returns the Express app. Vite + consumer `setup` mounting happens via a deferred `app.locals.ready` promise.
  - `runApp(app, options?)` — awaits `app.locals.ready`, then `app.listen` (with optional clustered start).
  - `getViteConfig(options?)` — returns a baseline Vite `InlineConfig` for the client SSR build (`appType: 'custom'`, `react()` plugin, `ssrManifest: true`).
  - Re-exports `createHealthCheck`, `requestTracing`, `finalErrorHandler` middleware.
  - Public types: `WebAppOptions`, `RunOptions`, `ViteConfigOptions`, `ExtendedRequest`.

  Breaking changes:
  - `getWebpackConfig` removed → use `getViteConfig`.
  - `WebAppOptions` shape replaces the old `AppOptions`. `paths.routes` / `paths.webpackConfig` / `paths.staticDirectories` are gone — the new API takes `serverEntry`, `templateHtml`, `staticDirectories`, `clientRoot` instead.
  - `useBabel` flag removed — pre-compile with Vite/SWC/etc.
  - `fetch-everywhere` removed — Node 22 has global `fetch`.
  - `express-enrouten` directory routing dropped from the default pipeline; consumers wire their own routes via `setup(app)`.
  - Package is now `"type": "module"` with dual ESM/CJS build at `build/{esm,cjs}/`.
  - `vite` and `@vitejs/plugin-react` are now peer dependencies of consumers.
  - Requires Node `>= 22`.

  Migration: replace `getWebpackConfig` with `getViteConfig`, build SSR client+server with Vite (consumer ships `entry-client.tsx` + `entry-server.tsx` + `index.html`), and mount routes / API via `options.setup`.

## 1.8.0

### Minor Changes

- dc4626b: Export types and fix dependencies

## 1.7.0

### Minor Changes

- 38321e2: Upgrade to webpack v5

## 1.6.0

### Minor Changes

- 855ee94: Add babel support

## 1.5.2

### Patch Changes

- a4103e3: Fix webpack configuration for jsx parsing, add css optimization support

## 1.5.1

### Patch Changes

- 763f153: Add better support for consumer-apps with updated configuration options

## 1.5.0

### Minor Changes

- 1111b9a: Fix package dependencies

## 1.4.13

### Patch Changes

- 883a366: Update readme with updated info to use package

## 1.4.12

### Patch Changes

- c8e5f00: Fix workspace range in published packages

## 1.4.11

### Patch Changes

- aa8a2e3: Use @dhruv-m-patel/eslint-config packages and fix formatting

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.10](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/web-app@1.4.9...@dhruv-m-patel/web-app@1.4.10) (2023-11-18)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.9](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/web-app@1.4.8...@dhruv-m-patel/web-app@1.4.9) (2023-11-14)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.8](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/web-app@1.4.7...@dhruv-m-patel/web-app@1.4.8) (2023-11-13)

### Bug Fixes

- Fix SSR error hydrating webpack config ([7fd4b39](https://github.com/dhruv-m-patel/packages/commit/7fd4b39990053fe099a367089db230a5878a4960))

## [1.4.7](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/web-app@1.4.6...@dhruv-m-patel/web-app@1.4.7) (2023-03-17)

### Bug Fixes

- Cleanup and fix dependencies for web-app ([07e4991](https://github.com/dhruv-m-patel/packages/commit/07e4991403d018a580fb3db43375a9066f9e6199))

## [1.4.6](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.5...@dhruv-m-patel/web-app@1.4.6) (2023-02-24)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.5](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.4...@dhruv-m-patel/web-app@1.4.5) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.4](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.3...@dhruv-m-patel/web-app@1.4.4) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.3](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.2...@dhruv-m-patel/web-app@1.4.3) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.2](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.1...@dhruv-m-patel/web-app@1.4.2) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/web-app

## [1.4.1](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/web-app@1.4.0...@dhruv-m-patel/web-app@1.4.1) (2023-02-22)

**Note:** Version bump only for package @dhruv-m-patel/web-app

# 1.4.0 (2023-02-22)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))

### Features

- Add a package to spin up web servers ([75997cd](https://github.com/dhruv-m-patel/node-react-monorepo/commit/75997cd855ac1e9bca0bd0d3f305d29f0f31f623))

# 1.3.0 (2023-02-21)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))

### Features

- Add a package to spin up web servers ([75997cd](https://github.com/dhruv-m-patel/node-react-monorepo/commit/75997cd855ac1e9bca0bd0d3f305d29f0f31f623))
