# CLAUDE.md — web-app boilerplate

**This file is a contract, not advice.** It defines where every file in this
package goes and what must accompany it. Agents working here follow it exactly;
a change that violates it is incomplete, not a stylistic difference.

Precedence: this file wins inside `boilerplates/web-app`. The repo root
`CLAUDE.md` governs everything it does not mention.

---

## 1. The canonical tree

This is the current, complete layout. Every rule below is derivable from it. If
a change makes the real tree stop matching this shape, the change is wrong.

```
boilerplates/web-app/
├── api/
│   └── api.yaml                    OpenAPI contract. The ONLY spec file.
├── src/
│   ├── client/                     Ships to the browser. Vite's root.
│   │   ├── index.html              SSR template
│   │   ├── entry-client.tsx        hydrateRoot
│   │   ├── entry-server.tsx        render(url) => { html, head }
│   │   ├── entry-server.test.ts    SSR contract (Node env)
│   │   ├── App.tsx                 Providers only. No markup.
│   │   ├── components/             Shared by 2+ features
│   │   │   ├── SiteHeader/
│   │   │   └── SiteFooter/
│   │   ├── features/               One folder per page/route
│   │   │   └── Home/
│   │   │       ├── Home.tsx
│   │   │       ├── Home.stories.tsx
│   │   │       ├── Home.test.tsx
│   │   │       ├── index.ts
│   │   │       └── sections/       Parts of THIS page only
│   │   │           ├── Hero/
│   │   │           ├── PackageGrid/
│   │   │           ├── ComponentShowcase/
│   │   │           ├── HooksShowcase/
│   │   │           ├── ApiSection/
│   │   │           └── Faq/
│   │   └── styles/
│   │       └── theme.css           Tailwind entry + library tokens
│   └── server/                     Runs in Node
│       ├── index.ts                configureApp + runApp. The entrypoint.
│       └── api/
│           ├── index.ts            express-app factory + validator wiring
│           ├── widgets.ts          Handlers + data for one resource
│           └── widgets.test.ts     Route tests for that resource
├── CLAUDE.md
├── readme.md
├── eslint.config.js
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── vitest.setup.ts
```

There is no `tests/` directory. There never will be. See §5.

---

## 2. The four-file rule

**Every `.tsx` component is a folder of exactly four files.** No exceptions —
not for small components, not for static ones, not for "I'll add tests later".

```
<Name>/
├── <Name>.tsx          the component. default export.
├── <Name>.stories.tsx  fixtures + named story exports
├── <Name>.test.tsx     imports the stories, asserts on them
└── index.ts            export { default } from './<Name>';
```

Copy this exactly:

```ts
// index.ts
export { default } from './Hero';
```

```tsx
// Hero.stories.tsx
import Hero from './Hero';

export default { title: 'Home/Hero', component: Hero };

export const Default = () => <Hero />;
```

```tsx
// Hero.test.tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './Hero.stories';

describe('Hero', () => {
  it('renders', () => {
    render(<stories.Default />);
    expect(screen.getByRole('heading')).toBeInTheDocument();
  });
});
```

Naming is mechanical: the folder, the three prefixes, and the component's
export name are the same PascalCase string. `Hero/Hero.tsx` exports `Hero`.
Never `Hero/index.tsx`. Never `hero/Hero.tsx`.

### Why four files, so you can reason about edge cases

- **`index.ts` is the seam.** Today it re-exports. When the component later
  needs wiring — a context, a data hook, a provider — that wiring goes _here_,
  so `<Name>.tsx` stays presentational and therefore story-able. Never put
  wiring in the component file to "save a file".
- **Stories own the fixtures.** Props, seed data, stubs and expected-value
  lists are defined in the stories file and exported from it. The test imports
  them. This is the whole point: fixtures live in one place, so a change to the
  component forces a change to the stories, which the test immediately sees.
- **Tests import stories, not the component**, for any case a story covers.
  That is what stops the two drifting.

### Fixtures that are not render output

Export them from the stories file as plain constants, and assert against them:

```tsx
// PackageGrid.stories.tsx
export const EXPECTED_PACKAGES = ['web-app', 'express-app' /* … */];

// PackageGrid.test.tsx
for (const name of stories.EXPECTED_PACKAGES) {
  expect(screen.getByText(name)).toBeInTheDocument();
}
```

Never retype a fixture value inside a test. If the test needs it, the stories
file exports it.

---

## 3. Placement: what you are adding → where it goes

| You are adding                  | Path                                        | Files to create                                                                 |
| ------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| A part of the Home page         | `src/client/features/Home/sections/<Name>/` | all four                                                                        |
| A component used by 2+ features | `src/client/components/<Name>/`             | all four                                                                        |
| A new page                      | `src/client/features/<Feature>/`            | all four, named `<Feature>.*`, plus `sections/`                                 |
| An API resource                 | `src/server/api/<resource>.ts`              | handlers + `<resource>.test.ts`, and paths in `api/api.yaml`                    |
| Server wiring                   | `src/server/index.ts`                       | —                                                                               |
| A browser-only widget           | wherever it belongs above                   | wrap it in `ClientOnly` from `@dhruv-m-patel/react-components`                  |
| A global style token            | `src/client/styles/theme.css`               | —                                                                               |
| A jsdom polyfill                | `vitest.setup.ts`                           | guarded by `typeof window !== 'undefined'`, with a comment naming what needs it |

**Promotion rule.** A section starts in `features/<Feature>/sections/`. The
moment a _second_ feature needs it, move the whole folder to
`src/client/components/` and update importers. Do not import across features;
do not pre-emptively put something in `components/` because it "feels shared".

---

## 4. Import rules

1. **Import the folder, never the implementation file.**
   `import Hero from './sections/Hero'` — correct.
   `import Hero from './sections/Hero/Hero'` — forbidden.
   Only `<Name>.stories.tsx` and `<Name>.test.tsx` may import `./<Name>`.
2. **Never import across features.** `features/A` must not reach into
   `features/B`. Shared code goes to `components/`.
3. **`src/client` must not import from `src/server`,** and the reverse holds
   too. The only thing they share is the HTTP contract in `api/api.yaml`.
4. **Prefer the published packages over local reimplementation.** If
   `@dhruv-m-patel/react-components` or `@dhruv-m-patel/react-hooks` already
   provides it, use theirs. A local helper that duplicates a package export is
   a defect — `ClientOnly` lives in the component library for exactly this
   reason.

---

## 5. Tests

- **Co-located, always.** A test sits beside its subject, inside the same
  folder. **Do not create a `tests/` directory**, and do not move tests into
  one.
- **Component tests** are `<Name>.test.tsx` in the component folder, first line
  `// @vitest-environment jsdom`.
- **API route tests** are `<resource>.test.ts` beside the handlers, using
  `supertest` against `createApiApp`. Cover at minimum: the success shape, the
  error shape, and that the validator refuses a path the spec does not declare.
- **Never change the Vitest default environment to jsdom.** It is `node` on
  purpose: `entry-server.test.ts` asserts browser globals stay out of the
  server render, and under jsdom `window` exists, so those assertions would
  pass while testing nothing.

---

## 6. Prohibited

Doing any of these means the change is rejected, regardless of whether it
works:

- Creating a `.tsx` component outside a folder of its own.
- Creating a component folder with fewer than four files.
- Naming a component file `index.tsx`.
- Importing `<Name>/<Name>` from outside that folder.
- Duplicating a fixture value into a test instead of exporting it from stories.
- Creating a `tests/` directory.
- Flipping the Vitest default environment to jsdom.
- Adding a second spec file alongside `api/api.yaml`.
- Adding a dependency without justifying it (see §8).

---

## 7. Constraints that outrank preference

These are not organizational, but a reorganization that breaks them is still
broken.

- `src/client/entry-server.tsx` must keep exporting
  `render(url) => { html, head }`. That signature is what
  `@dhruv-m-patel/web-app` calls.
- Anything reading `window`, `navigator` or timers **during render** goes
  behind `ClientOnly`. `useEventListener` throws on the server; `useOnline`
  does not throw but causes a hydration mismatch.
- **`src/` is source only. Production reads `dist/` and never `src/`.** Vite's
  root is `src/client` so that dev transforms source directly, but both builds
  write to `<root>/dist/{client,server}`, and `src/server/index.ts` passes a
  mode-dependent `clientRoot`: `src/client` in development, the package root in
  production. Do not collapse those two into one value.
- **Build scripts pin `NODE_ENV=production`.** Vite honours an explicitly set
  `NODE_ENV`, so without it a developer with `NODE_ENV=development` in their
  shell silently ships a React development bundle — 659 kB instead of 401 kB,
  with `react-dom.development` inlined. `--mode production` alone does not
  prevent this.
- **Production runs plain JavaScript on plain node.** `start` is
  `node dist/server/index.js` — no `tsx`, no TypeScript loader, no bundler at
  runtime. The whole server tree is compiled by `tsc -p tsconfig.build.json`
  into `dist/server/`, so `src/` is never deployed and never read in
  production. Do not change `start` back to running a `.ts` file.
- **Nothing but the app ships in `dist/client`.** Vite's `manifest` and
  `ssrManifest` are turned off because nothing reads them and
  `express.static` would otherwise serve `dist/client/.vite/*` publicly. The
  `minifyHtmlShell` plugin strips the template's comments and whitespace; it
  must keep `<!--app-head-->` and `<!--app-html-->` intact, because
  `configureApp` substitutes those at request time. If you edit that plugin,
  verify a served page contains zero of either placeholder.
- **The build has three stages and the order matters.**
  `build:client` (Vite → `dist/client`), `build:ssr` (Vite → `dist/server/
entry-server.js`), then `build:server` (tsc → `dist/server/*.js`). The Vite
  SSR stage empties `dist/server`, so tsc must run after it, never before.
- The preflight check in `src/server/index.ts` must stay — it catches a partial
  build (for example a server compiled without its client assets) at startup
  rather than on the first request. Yarn 4 does not run `pre` scripts, so
  `serve` chains `build && start` explicitly.
- **The `/assets` static handler in `setup()` must stay.** Vite content-hashes
  those filenames, so they are safe to cache permanently, and `configureApp`'s
  own `express.static` sets no caching headers at all (`max-age=0`). Registering
  ours in `setup` works because `setup` runs before that middleware.
- **`src/server/index.ts` must keep passing
  `viteConfig: { configFile: <projectRoot>/vite.config.ts }`.** Vite resolves
  its config relative to `root`, which is `src/client`, while the config lives
  at the package root. Drop that line and the dev server starts with no plugins
  at all — including `@tailwindcss/vite` — so every utility class disappears in
  development while `yarn build` keeps producing correct CSS. The build passing
  is not evidence that dev works. `src/server/devStyles.test.ts` guards this.
- **`theme.css` needs no `@source` line for `react-components`.** It used to:
  the library was consumed pre-built, so Tailwind could not see the class names
  inside `dist/` and generated none of its utilities. The library now ships
  those utilities already compiled in `@dhruv-m-patel/react-components/styles`,
  so importing that stylesheet is the whole integration. Re-adding an `@source`
  pointing into `node_modules` would make Tailwind rescan the library and emit a
  second copy of every utility.

---

## 8. Dependencies

Everything added here is inherited by everyone who copies this template. Before
adding one, answer: _would a consumer of this template want this?_ If the
answer is "it was convenient for me", do not add it.

Storybook is deliberately **absent**. The story files are plain CSF-shaped
modules, so a catalogue tool can be introduced later as config, without
rewriting a single file. Do not add Storybook to make stories "real".

### Brand palettes and the design documents

`brands.json` is the single source. `yarn design:build` reads it and writes four
files; `yarn design:lint` regenerates them in memory and exits 1 on any
difference, so none of them can be edited by hand and survive.

| Generated file                 | What it is                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `src/client/styles/brands.css` | One token scope per brand, `:root[data-brand='<id>']`, plus an unscoped `:root` default and the global blocks once |
| `DESIGN.md`                    | The entry document: the palette `:root` serves, linking to the others                                              |
| `docs/design/ocean.md`         | The Ocean palette                                                                                                  |
| `docs/design/sunset.md`        | The Sunset palette                                                                                                 |

**One document per token set.** Each brand is a separate `TokenSet`, so each gets
its own contrast-gated palette and its own document. The entry document is the
default brand's; the others are linked from it through the emitter's `related`
option, because the design.md format has no cross-reference of its own. Do not
generate a separate document for the default brand as well — that writes the
same palette twice and the two copies drift.

Pass the app's own `omitted` reasons. The emitter's defaults explain what "the
package" ships and no component token tier exists, which is true of the design
system and nonsense in an application's document.

Adding a brand is one entry in `brands.json` and `yarn design:build`. Nothing
else: the switcher reads the same file, so the UI and the palettes cannot
disagree about which brands exist.

The switcher writes `data-brand` on `document.documentElement`, not on a wrapper,
so anything portalled out of the tree — a dialog, a toast — is covered too. The
server emits no attribute, which means the first paint is the unscoped default
and a stored choice is applied on hydration. Light and dark do not flash because
all three mode states live in the stylesheet; brand does, because the server
cannot know the choice without a cookie.

---

`@dhruv-m-patel/design-system` is a **devDependency, and only that — and this
app is the exception, not the pattern.** A consumer who wants a single
`DESIGN.md` installs nothing and runs
`yarn dlx -p @dhruv-m-patel/design-system ds design`. This app holds the package
because it generates a document _per brand_ and scopes a stylesheet per brand,
which needs `emitDesignMd` and `emitSemanticCss` rather than the command. Do not
copy the dependency into an app that only wants one palette. The app
gets its tokens at runtime through `@dhruv-m-patel/react-components/styles`,
which already carries them; the core is here solely so `yarn design:build` can
generate `DESIGN.md` from the same token set the stylesheet is built from. An
app that does not want that document can drop the dependency, the two
`design:*` scripts and `scripts/build-designmd.mjs` together, and nothing about
how it renders changes. Do not promote it to a runtime dependency: importing
tokens from two places is how the two copies drift.

---

## 9. Definition of done

A change is done when all of these pass, from the repo root:

```bash
yarn workspace web-app run typecheck
yarn workspace web-app run lint
yarn workspace web-app run test
yarn workspace web-app run build
```

Plus these structural checks, which catch contract violations the compiler
cannot:

```bash
cd boilerplates/web-app

# 1. Every component folder has all four files. PascalCase folders are
#    components; lowercase ones (components/, sections/, features/, styles/)
#    are containers and are skipped.
for d in $(find src/client -mindepth 1 -type d -not -path '*/dist/*' \
           | grep -E '/[A-Z][A-Za-z]*$'); do
  n=$(basename "$d")
  for f in "$n.tsx" "$n.stories.tsx" "$n.test.tsx" index.ts; do
    [ -f "$d/$f" ] || echo "MISSING $d/$f"
  done
done

# 2. No deep imports across folder boundaries (importing <Name>/<Name>).
python3 - <<'EOF'
import re, pathlib
bad = [f"{f}: {m.group(1)}"
       for f in pathlib.Path('src').rglob('*.ts*')
       for m in re.finditer(r"from '([^']+)'", f.read_text())
       if (p := m.group(1).split('/'))[-1:] == p[-2:-1] and p[-1][:1].isupper()]
print('\n'.join(bad) if bad else '(no deep imports)')
EOF

# 3. No tests directory.
[ -d tests ] && echo "tests/ MUST NOT EXIST" || echo "(absent, correct)"
```

For any change to styling or page structure, the build passing is **not**
sufficient evidence. Start the server and look at the page:

```bash
yarn workspace web-app run dev     # or: build && start
```
