/**
 * Hand-written declarations for the build helper. The module is plain ESM so
 * the build can run it with bare node, but `src/styles/stylesheet.test.ts`
 * imports it to avoid depending on `dist/`, and `tsc` has no types for a `.mjs`
 * without `allowJs`.
 */
export declare const packageRoot: string;
export declare function buildStylesheet(): string;
