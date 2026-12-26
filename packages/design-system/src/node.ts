import { readFileSync } from 'node:fs';
import {
  defineTheme,
  type DefineThemeOptions,
  type TokenFile,
} from './define-theme';
import type { TokenSet } from './types';

/**
 * Node-only entry. The main entry has to stay importable in a browser —
 * `@dhruv-m-patel/design-system-react` calls `defineTheme` from component code,
 * and a static `node:fs` import there fails the bundle outright with
 * `"readFileSync" is not exported by "__vite-browser-external"`. Anything that
 * touches the filesystem lives here instead.
 */

/** Reads and parses a token file from disk. */
export function readTokenFile(file: string): TokenFile {
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError(`token file is not an object: ${file}`);
  }
  return parsed as TokenFile;
}

/** `defineTheme` with the token file read from a path. */
export function defineThemeFromFile(
  file: string,
  options: Omit<DefineThemeOptions, 'tokens'> = {}
): TokenSet {
  return defineTheme({ ...options, tokens: readTokenFile(file) });
}
