# @dhruv-m-patel/eslint-config-react

## 1.0.0

### Major Changes

- f99aa24: Rename ESLint configs and migrate to ESLint 9 flat config:
  - `@dhruv-m-patel/eslint-config-base` → `@dhruv-m-patel/eslint-config-core` (1.0.0)
  - `@dhruv-m-patel/eslint-config-react` → `@dhruv-m-patel/eslint-config-web` (1.0.0)

  Both packages are now ESM and ship ESLint 9 flat config (default-export an array). They no longer extend Airbnb (not yet flat-config compatible) — replaced with `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier`. Web extends core with `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`.

  Consumer migration: replace `@dhruv-m-patel/eslint-config-base` devDep with `@dhruv-m-patel/eslint-config-core` (or `-web` for React projects), bump to `eslint@^9`, and replace `.eslintrc` with `eslint.config.js` re-exporting the workspace package.

### Patch Changes

- Updated dependencies [f99aa24]
  - @dhruv-m-patel/eslint-config-core@1.0.0

## 1.1.1

### Patch Changes

- 883a366: Update readme with updated info to use package
- Updated dependencies [883a366]
  - @dhruv-m-patel/eslint-config-base@1.1.1

## 1.1.0

### Minor Changes

- c8e5f00: Fix workspace range in published packages

### Patch Changes

- Updated dependencies [c8e5f00]
  - @dhruv-m-patel/eslint-config-base@1.1.0

## 1.0.0

### Major Changes

- aa8a2e3: Use @dhruv-m-patel/eslint-config packages and fix formatting

### Patch Changes

- Updated dependencies [aa8a2e3]
  - @dhruv-m-patel/eslint-config-base@1.0.0
