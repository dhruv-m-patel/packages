# Change Log

## 2.1.0

### Minor Changes

- 5abd6bf: Add `ClientOnly`, a wrapper that defers rendering its children until after
  hydration. Use it around anything that reads a browser global during render:
  hooks touching `window` throw on the server, and hooks reading `navigator`
  return a different value there, causing a hydration mismatch. Accepts an
  optional `fallback` rendered on the server and during the first client render.

## 2.0.0

### Major Changes

- f99aa24: Rename ESLint configs and migrate to ESLint 9 flat config:
  - `@dhruv-m-patel/eslint-config-base` → `@dhruv-m-patel/eslint-config-core` (1.0.0)
  - `@dhruv-m-patel/eslint-config-react` → `@dhruv-m-patel/eslint-config-web` (1.0.0)

  Both packages are now ESM and ship ESLint 9 flat config (default-export an array). They no longer extend Airbnb (not yet flat-config compatible) — replaced with `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`. Web extends core with `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`.

  Consumer migration: replace `@dhruv-m-patel/eslint-config-base` devDep with `@dhruv-m-patel/eslint-config-core` (or `-web` for React projects), bump to `eslint@^9`, and replace `.eslintrc` with `eslint.config.js` re-exporting the workspace package.

- 26a4560: Full source replacement: Vite + Vitest + Storybook 8 + Tailwind v4 + Radix/shadcn-based component catalog (~41 components). React 19 / 18 peer support.

  Breaking changes:
  - Drops Material-UI v4 entirely. All MUI components are gone; replacements are Radix-based primitives styled with Tailwind v4. There is no API compatibility shim — consumers must migrate component by component.
  - New `./styles` export shipping the Tailwind v4 theme CSS (`./dist/styles/theme.css`). Consumers must import this once at the app root.
  - Build output moved from `build/{cjs,esm}/` → `dist/index.js` + `dist/index.d.ts` (ESM-only library).
  - Drops Jest in favor of Vitest. Drops Storybook 6 in favor of Storybook 8.
  - Requires React `^18.0.0 || ^19.0.0` and React DOM at the matching major.
  - Requires consumer build to handle Tailwind v4 (CSS-first config) and the `@tailwindcss/vite` (or PostCSS) plugin.

  Migration: replace `@material-ui/*` imports with the new Radix-styled equivalents from this package, import `@dhruv-m-patel/react-components/styles` once at app root, and ensure your bundler is Tailwind v4 aware.

## 1.3.0

### Minor Changes

- 1111b9a: Fix package dependencies

## 1.2.14

### Patch Changes

- 883a366: Update readme with updated info to use package

## 1.2.13

### Patch Changes

- c8e5f00: Fix workspace range in published packages

## 1.2.12

### Patch Changes

- aa8a2e3: Use @dhruv-m-patel/eslint-config packages and fix formatting

## 1.2.11

### Patch Changes

- 974891f: Fixed type resolution for tests

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.2.10](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-components@1.2.9...@dhruv-m-patel/react-components@1.2.10) (2023-11-18)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.9](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-components@1.2.8...@dhruv-m-patel/react-components@1.2.9) (2023-11-14)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.8](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-components@1.2.7...@dhruv-m-patel/react-components@1.2.8) (2023-11-13)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.7](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-components@1.2.6...@dhruv-m-patel/react-components@1.2.7) (2023-03-17)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.6](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.5...@dhruv-m-patel/react-components@1.2.6) (2023-02-24)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.5](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.4...@dhruv-m-patel/react-components@1.2.5) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.4](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.3...@dhruv-m-patel/react-components@1.2.4) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.3](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.2...@dhruv-m-patel/react-components@1.2.3) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.2](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.1...@dhruv-m-patel/react-components@1.2.2) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-components

## [1.2.1](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-components@1.2.0...@dhruv-m-patel/react-components@1.2.1) (2023-02-22)

**Note:** Version bump only for package @dhruv-m-patel/react-components

# 1.2.0 (2023-02-22)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))
- fix the code formatting ([c11a223](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c11a223ae9225685ae5c8814e55c6d12fb013283))

### Features

- add a package for react components reusable for frontends ([e9792b7](https://github.com/dhruv-m-patel/node-react-monorepo/commit/e9792b78e0a915d1043a03e232a58b0b90badeea))

# 1.1.0 (2023-02-21)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))
- fix the code formatting ([c11a223](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c11a223ae9225685ae5c8814e55c6d12fb013283))

### Features

- add a package for react components reusable for frontends ([e9792b7](https://github.com/dhruv-m-patel/node-react-monorepo/commit/e9792b78e0a915d1043a03e232a58b0b90badeea))
