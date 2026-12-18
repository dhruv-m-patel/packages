import core from '@dhruv-m-patel/eslint-config-core';
import web from '@dhruv-m-patel/eslint-config-web';

// Server-side files get the Node-only core config; everything under src/ is
// browser + React, so it gets the web config layered on top. Flat config is a
// plain array, so composing the two packages is just concatenation.
export default [
  ...core,
  { ignores: ['src/client/dist/**'] },
  ...web.map((entry) =>
    entry.files ? entry : { ...entry, files: ['src/client/**/*.{ts,tsx}'] }
  ),
];
