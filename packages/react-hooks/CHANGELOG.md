# Change Log

## 2.0.0

### Major Changes

- f99aa24: Rename ESLint configs and migrate to ESLint 9 flat config:
  - `@dhruv-m-patel/eslint-config-base` → `@dhruv-m-patel/eslint-config-core` (1.0.0)
  - `@dhruv-m-patel/eslint-config-react` → `@dhruv-m-patel/eslint-config-web` (1.0.0)

  Both packages are now ESM and ship ESLint 9 flat config (default-export an array). They no longer extend Airbnb (not yet flat-config compatible) — replaced with `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`. Web extends core with `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`.

  Consumer migration: replace `@dhruv-m-patel/eslint-config-base` devDep with `@dhruv-m-patel/eslint-config-core` (or `-web` for React projects), bump to `eslint@^9`, and replace `.eslintrc` with `eslint.config.js` re-exporting the workspace package.

- b0fb005: Modernize: Vite library build (`dist/index.js`, `dist/index.d.ts`), Vitest + jsdom, React 19 ready, generic typing for `useFetch<T>` and `usePreviousValue<T>`, native `fetch` only, all `any` removed from public signatures.

  Breaking changes:
  - Build output moved from `build/{cjs,esm}/` → single ESM `dist/index.js` with `dist/index.d.ts`. Package is now `"type": "module"` and ESM-only.
  - Drops Jest in favor of Vitest. Drops `@babel/eslint-parser`, `ts-jest`, `jest-junit`, `jest`.
  - Requires React `^18.0.0 || ^19.0.0`. `@types/react` bumped to v19.
  - Several hook signatures tightened: `useFetch` is generic, `usePreviousValue` is generic, `useEventListener` typed against `Event`, `useToggle` returns `[boolean, () => void]`, `useGeolocation` exposes properly typed state. Behavior unchanged.

  Migration: ESM-only consumers should already work; CommonJS consumers must `import()` or move to ESM.

## 1.3.0

### Minor Changes

- 1111b9a: Fix package dependencies

## 1.2.13

### Patch Changes

- 883a366: Update readme with updated info to use package

## 1.2.12

### Patch Changes

- c8e5f00: Fix workspace range in published packages

## 1.2.11

### Patch Changes

- aa8a2e3: Use @dhruv-m-patel/eslint-config packages and fix formatting

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.2.10](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-hooks@1.2.9...@dhruv-m-patel/react-hooks@1.2.10) (2023-11-18)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.9](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-hooks@1.2.8...@dhruv-m-patel/react-hooks@1.2.9) (2023-11-14)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.8](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-hooks@1.2.7...@dhruv-m-patel/react-hooks@1.2.8) (2023-11-13)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.7](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/react-hooks@1.2.6...@dhruv-m-patel/react-hooks@1.2.7) (2023-03-17)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.6](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.5...@dhruv-m-patel/react-hooks@1.2.6) (2023-02-24)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.5](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.4...@dhruv-m-patel/react-hooks@1.2.5) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.4](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.3...@dhruv-m-patel/react-hooks@1.2.4) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.3](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.2...@dhruv-m-patel/react-hooks@1.2.3) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.2](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.1...@dhruv-m-patel/react-hooks@1.2.2) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

## [1.2.1](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/react-hooks@1.2.0...@dhruv-m-patel/react-hooks@1.2.1) (2023-02-22)

**Note:** Version bump only for package @dhruv-m-patel/react-hooks

# 1.2.0 (2023-02-22)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))

### Features

- add a package for custom react hooks reusable for frontends ([b89a8e6](https://github.com/dhruv-m-patel/node-react-monorepo/commit/b89a8e6c5d71f7cb89cb2f3260ffb8bbe5b7740a))
- **react-hooks:** Add custom hooks ([#20](https://github.com/dhruv-m-patel/node-react-monorepo/issues/20)) ([c02f42f](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c02f42f215f9ba7443590e68828cb368eb2f4970))

# 1.1.0 (2023-02-21)

### Bug Fixes

- Fix dependency diffs ([9dc7fbb](https://github.com/dhruv-m-patel/node-react-monorepo/commit/9dc7fbb59532590da154c9bb136de19716100aba))

### Features

- add a package for custom react hooks reusable for frontends ([b89a8e6](https://github.com/dhruv-m-patel/node-react-monorepo/commit/b89a8e6c5d71f7cb89cb2f3260ffb8bbe5b7740a))
- **react-hooks:** Add custom hooks ([#20](https://github.com/dhruv-m-patel/node-react-monorepo/issues/20)) ([c02f42f](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c02f42f215f9ba7443590e68828cb368eb2f4970))
