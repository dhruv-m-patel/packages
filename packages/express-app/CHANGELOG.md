# Change Log

## 2.0.0

### Major Changes

- f99aa24: Rename ESLint configs and migrate to ESLint 9 flat config:
  - `@dhruv-m-patel/eslint-config-base` → `@dhruv-m-patel/eslint-config-core` (1.0.0)
  - `@dhruv-m-patel/eslint-config-react` → `@dhruv-m-patel/eslint-config-web` (1.0.0)

  Both packages are now ESM and ship ESLint 9 flat config (default-export an array). They no longer extend Airbnb (not yet flat-config compatible) — replaced with `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`. Web extends core with `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`.

  Consumer migration: replace `@dhruv-m-patel/eslint-config-base` devDep with `@dhruv-m-patel/eslint-config-core` (or `-web` for React projects), bump to `eslint@^9`, and replace `.eslintrc` with `eslint.config.js` re-exporting the workspace package.

- e5a22e6: Full source replacement: rewritten on Vitest with dual CJS+ESM build (`build/cjs/`, `build/esm/` with `.d.ts` in both), middleware modularized (`finalErrorHandler`, `requestTracing`, `createHealthCheck` exported individually), Node 22 engines.

  Breaking changes:
  - Drops Swagger 2 validator (`swagger-express-validator` removed). `apiOptions.specType` now accepts `'openapi'` only; pass an OpenAPI 3 spec.
  - Drops `useBabel` flag and `@babel/register` runtime path. Consumers ship pre-compiled JS or use a runtime loader of their choice.
  - Drops Jest in favor of Vitest (consumer-facing only if you imported test helpers; the public runtime API is unchanged otherwise).
  - Requires Node `>= 22` and `express >= 4` as a peer dep.

  Migration: remove any `apiOptions.specType: 'swagger'` config and convert the spec to OpenAPI 3; remove any `useBabel: true` and pre-compile your TS/JSX before passing routes into `setup`.

## 1.5.0

### Minor Changes

- dc4626b: Export types and fix dependencies

## 1.4.0

### Minor Changes

- 855ee94: Add babel support

## 1.3.1

### Patch Changes

- 763f153: Add better support for consumer-apps with updated configuration options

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

## [1.2.10](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/express-app@1.2.9...@dhruv-m-patel/express-app@1.2.10) (2023-11-18)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.9](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/express-app@1.2.8...@dhruv-m-patel/express-app@1.2.9) (2023-11-14)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.8](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/express-app@1.2.7...@dhruv-m-patel/express-app@1.2.8) (2023-11-13)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.7](https://github.com/dhruv-m-patel/packages/compare/@dhruv-m-patel/express-app@1.2.6...@dhruv-m-patel/express-app@1.2.7) (2023-03-17)

### Bug Fixes

- Cleanup and fix dependencies for express-app ([d92311e](https://github.com/dhruv-m-patel/packages/commit/d92311e816bf7f33699fb888602646e2e54b26a4))

## [1.2.6](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.5...@dhruv-m-patel/express-app@1.2.6) (2023-02-24)

### Bug Fixes

- Fix code formatting ([2226301](https://github.com/dhruv-m-patel/node-react-monorepo/commit/2226301db6b0df4323518f47bd5e60ca02663d2a))
- Update AppRunOptions defaults ([32d96a1](https://github.com/dhruv-m-patel/node-react-monorepo/commit/32d96a1223eb1bca96cac2a6a6832893fd688b41))

## [1.2.5](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.4...@dhruv-m-patel/express-app@1.2.5) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.4](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.3...@dhruv-m-patel/express-app@1.2.4) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.3](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.2...@dhruv-m-patel/express-app@1.2.3) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.2](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.1...@dhruv-m-patel/express-app@1.2.2) (2023-02-23)

**Note:** Version bump only for package @dhruv-m-patel/express-app

## [1.2.1](https://github.com/dhruv-m-patel/node-react-monorepo/compare/@dhruv-m-patel/express-app@1.2.0...@dhruv-m-patel/express-app@1.2.1) (2023-02-22)

**Note:** Version bump only for package @dhruv-m-patel/express-app

# 1.2.0 (2023-02-22)

### Bug Fixes

- Fix start-dev ([23766d2](https://github.com/dhruv-m-patel/node-react-monorepo/commit/23766d2a79ea23e9d2cd3a16dd7204fc95628a66))
- Fix version mismatches ([df5bbf2](https://github.com/dhruv-m-patel/node-react-monorepo/commit/df5bbf264bb941cd659280ce099fa4557f0e76d0))

### Features

- add @dhruv-m-patel/express-app as a separate package to run apps ([19f732e](https://github.com/dhruv-m-patel/node-react-monorepo/commit/19f732eee4f68d0642a7d760b6dc0b89855457b9))
- change react-app to be a universal react app ([e8645ce](https://github.com/dhruv-m-patel/node-react-monorepo/commit/e8645cea896dc249be5d37b62e2b27968945a0ce))
- upgrade babel packages ([354d038](https://github.com/dhruv-m-patel/node-react-monorepo/commit/354d0389aba5cfb55653be99adbcd365107ac339))
- upgrade eslint, jest and prettier packages ([c2e84f1](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c2e84f104e2a1e82257df90cb8660cc8024225b9))

# 1.1.0 (2023-02-21)

### Bug Fixes

- Fix start-dev ([23766d2](https://github.com/dhruv-m-patel/node-react-monorepo/commit/23766d2a79ea23e9d2cd3a16dd7204fc95628a66))
- Fix version mismatches ([df5bbf2](https://github.com/dhruv-m-patel/node-react-monorepo/commit/df5bbf264bb941cd659280ce099fa4557f0e76d0))

### Features

- add @dhruv-m-patel/express-app as a separate package to run apps ([19f732e](https://github.com/dhruv-m-patel/node-react-monorepo/commit/19f732eee4f68d0642a7d760b6dc0b89855457b9))
- change react-app to be a universal react app ([e8645ce](https://github.com/dhruv-m-patel/node-react-monorepo/commit/e8645cea896dc249be5d37b62e2b27968945a0ce))
- upgrade babel packages ([354d038](https://github.com/dhruv-m-patel/node-react-monorepo/commit/354d0389aba5cfb55653be99adbcd365107ac339))
- upgrade eslint, jest and prettier packages ([c2e84f1](https://github.com/dhruv-m-patel/node-react-monorepo/commit/c2e84f104e2a1e82257df90cb8660cc8024225b9))
