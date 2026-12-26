# @dhruv-m-patel/design-system

Framework-agnostic design tokens. One brand colour goes in; a gamut-mapped
OKLCH palette with light and dark roles comes out, with every text pair
measured against WCAG 4.5:1 and every focus ring against 3:1 before it can be
emitted.

It has no React or Tailwind dependency, and no peer dependencies at all. Its
only runtime dependency is `culori`, which does the colour maths. It ships four
stylesheets, a DTCG token file, a small TypeScript API and a `ds` CLI.

## Most consumers never install this directly

Tokens reach an application through whichever of these it already has:

| You have                                  | You import                                  | Install this package?   |
| ----------------------------------------- | ------------------------------------------- | ----------------------- |
| `@dhruv-m-patel/react-components`         | `@dhruv-m-patel/react-components/styles`    | No                      |
| `@dhruv-m-patel/design-system-react`      | `@dhruv-m-patel/design-system-react/styles` | No                      |
| Plain HTML, or any non-React stack        | the emitted `semantic.css` by `<link>`      | No — copy or serve it   |
| A build step that generates its own theme | `defineTheme` plus the emitters             | Yes, as a devDependency |

Both React packages inline these stylesheets into the one they ship, so their
`/styles` export already carries the full token set. Adding this package
alongside one of them gives you two copies of the same tokens, which is how the
two drift.

---

## Path 1 — plain HTML

This path needs no React, no Tailwind, no build step and no render-blocking
script. Two `<link>` elements, and the page is correct in light and dark on
first paint:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link
      rel="stylesheet"
      href="/node_modules/@dhruv-m-patel/design-system/dist/css/semantic.css"
    />
    <link
      rel="stylesheet"
      href="/node_modules/@dhruv-m-patel/design-system/dist/css/preflight.css"
    />
  </head>
  <body>
    <button
      style="
        background: var(--primary);
        color: var(--primary-foreground);
        border-radius: var(--radius-md);
      "
    >
      Primary
    </button>
  </body>
</html>
```

The two lines do different jobs, and only the first is required:

- **`semantic.css`** declares the role tokens — `--primary`, `--background`,
  `--border`, the radius, shadow, font, duration and easing values — in all
  three mode states. It declares variables and paints nothing. Link this alone
  and `var(--background)` resolves to the right value for the current mode,
  but `<body>` keeps the browser's own white background and Times.
- **`preflight.css`** is what paints: it sets `background-color`, `color` and
  `font-family` on `body` from those tokens, and gives every element
  `border-color: var(--border)`. Skip it if you would rather write those
  element rules yourself.

Add `base.css` as well if you need to reach a raw ramp step such as
`--brand-300` rather than a role.

### The three mode states

`semantic.css` emits the role tier three times, in this order:

1. `:root` — light, unconditional.
2. `@media (prefers-color-scheme: dark) :root:not([data-theme='light'])` —
   dark when the operating system asks for it, unless the page has pinned
   light.
3. `:root[data-theme='dark']` — dark pinned explicitly, last and therefore
   winning.

Three states rather than two is what removes the need for a script in `<head>`.
The correct mode is already in the stylesheet, so there is no flash to prevent
and nothing to block rendering on. A theme toggle is then one attribute:

```js
document.documentElement.setAttribute('data-theme', 'dark'); // pin dark
document.documentElement.setAttribute('data-theme', 'light'); // pin light
document.documentElement.removeAttribute('data-theme'); // back to the OS
```

`prefers-reduced-motion: reduce` collapses every `--duration-*` to `0ms`, and
`forced-colors: active` remaps the whole role tier to CSS system colours, so
components inherit the user's contrast theme without any of them needing
`forced-color-adjust: none`. Both blocks come with `semantic.css`; neither
needs configuring.

---

## Path 2 — through the React adapter or the component library

Here the tokens arrive transitively and this package stays out of your
`package.json`.

With `@dhruv-m-patel/react-components`, import the stylesheet once at the root
of the app:

```ts
import '@dhruv-m-patel/react-components/styles';
```

With `@dhruv-m-patel/design-system-react`, the same:

```ts
import '@dhruv-m-patel/design-system-react/styles';
```

The two files are not identical, and the difference is deliberate:

- **`react-components/styles`** carries all four stylesheets in cascade order —
  primitives, roles, the Tailwind adapter, then the layered element defaults —
  followed by the library's own Tailwind utilities, already compiled.
- **`design-system-react/styles`** carries three: primitives, roles and the
  element defaults. It leaves out the Tailwind adapter, because that package
  binds React rather than Tailwind. Import `css/theme.css` from here if you
  want the utility mapping alongside it.

In both, the bare package specifiers are already inlined, so either file also
works through a plain `<link>`. Neither imports Tailwind's own entry point: the
application owns that line, because import order is your only lever for
overriding `@theme`.

The adapter also re-exports `defineTheme` and `generateTheme` from this
package, so building a theme at runtime does not require installing the core
either. It cannot re-export the `./node` entry; the next section says why.

Everything in Path 1 about the three mode states still applies — `data-theme`
on the root element is the same mechanism, whichever package delivered the
stylesheet.

---

## Path 3 — generating a theme at build time

This is the one case that wants a direct dependency, and it should be a
**devDependency**: the generated CSS ships, the generator does not.

```bash
yarn add -D @dhruv-m-patel/design-system
```

```ts
import { defineTheme, emitSemanticCss } from '@dhruv-m-patel/design-system';
import { writeFileSync } from 'node:fs';

const ocean = defineTheme({ brand: 'oklch(0.58 0.14 230)' });
writeFileSync('src/styles/ocean.css', emitSemanticCss(ocean));
```

`defineTheme` takes a brand colour, a parsed token file, or both. With both,
file values win role by role, so a brand colour can supply the whole palette
while a few roles stay hand-pinned. With neither, you get the shipped default
set, generated from `oklch(0.592 0.19 292)`.

### `defineTheme` will not read a file for you

`defineTheme` is isomorphic — the React adapter calls it from component code —
so it cannot import `node:fs`, and a static import there fails the bundle
outright. Passing a **path** as `tokens` is therefore refused; `tokens` is an
already-parsed object.

When you have a path, go through the Node-only entry:

```ts
import {
  defineThemeFromFile,
  readTokenFile,
} from '@dhruv-m-patel/design-system/node';

const set = defineThemeFromFile('./tokens/ocean.json');
```

`./node` is deliberately not re-exported from the main entry, so that the main
entry stays importable from browser code.

### More than one token set on a page

`emitSemanticCss` takes a selector, which is how two brands coexist:

```ts
const css = [
  emitSemanticCss(ocean, { selector: ":root[data-brand='ocean']" }),
  emitSemanticCss(sunset, {
    selector: ":root[data-brand='sunset']",
    globals: false,
  }),
].join('\n');
```

The three mode states compose onto whatever selector you pass, so each scope
keeps its own light, dark and system-preference behaviour instead of
inheriting one global mode. Pass `globals: false` on every scope after the
first: the reduced-motion and forced-colors blocks are global and identical for
every token set, so repeating them per brand only adds bytes.

An attribute selector also outranks a plain `:root` on specificity, so a scoped
set beats an unscoped one wherever both apply, whichever order they were
concatenated in.

### Everything the emitters produce

| Export                | Emitter                          | Contents                                                                    |
| --------------------- | -------------------------------- | --------------------------------------------------------------------------- |
| `./css/base.css`      | `emitBaseCss(set)`               | Primitive ramps as `--brand-500`, `--grey-100`. No roles, no modes.         |
| `./css/semantic.css`  | `emitSemanticCss(set, options?)` | Role tokens in three mode states, plus dimensions and the two media blocks. |
| `./css/preflight.css` | `emitPreflightCss()`             | `body` and `*` element defaults, in `@layer ds-base`.                       |
| `./css/theme.css`     | `emitTailwindCss(set)`           | Tailwind v4 `@theme` bridge and the `dark` custom variant.                  |
| `./tokens.json`       | `emitDtcgTokens(set)`            | The whole set in DTCG format.                                               |
| `DESIGN.md`           | `emitDesignMd(set, identity)`    | A generated, human-readable document. Output only — see below.              |

---

## Overriding tokens, and the collision you should expect

**The token blocks are unlayered on purpose.** Element rules in
`preflight.css` sit in `@layer ds-base` so your own `body` rule wins without
`!important`, but the token declarations are left outside any layer so that
your own `:root` can beat them. One file cannot be both, which is why they are
two files.

Unlayered means plain cascade rules decide, and the cascade compares
specificity before source order. The three mode blocks do not have equal
specificity:

| Block                                       | Specificity |
| ------------------------------------------- | ----------- |
| `:root` (light)                             | `0,1,0`     |
| `:root:not([data-theme='light'])` (OS dark) | `0,2,0`     |
| `:root[data-theme='dark']` (pinned dark)    | `0,2,0`     |

So a consumer's own `:root { --primary: … }`, placed after the package
stylesheet, **wins in light and loses in both dark states.** The override looks
like it worked, and then silently stops applying the moment a visitor's
operating system is set to dark. Verified in Chrome against the emitted file:
with the stylesheet linked and a later `:root { --primary: oklch(0.6 0.2 30) }`,
the pinned-light value is the override and both dark values are the package's.

Two ways to override deliberately. Either match the mode blocks:

```css
:root {
  --primary: oklch(0.6 0.2 30);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    --primary: oklch(0.7 0.18 30);
  }
}

:root[data-theme='dark'] {
  --primary: oklch(0.7 0.18 30);
}
```

Or raise specificity once and cover every mode with a single block:

```css
:root:root {
  --primary: oklch(0.6 0.2 30);
}
```

`:root:root` ties the dark blocks at `0,2,0` and wins on source order, so long
as your stylesheet loads after the package's. Use it when one value should hold
in both modes; use the three-block form when light and dark want different
values, which for a colour is usually the case.

The same arithmetic is why the scoped emit in Path 3 works at all, and why it
is the better answer when you are overriding more than a token or two: a brand
scope beats the unscoped default outright, and keeps all three mode states.

---

## The contrast gates

The gates run inside the build and throw rather than reporting.

- Text pairs — every filled surface against the role that renders text on it —
  need **4.5:1** (`TEXT_CONTRAST_MIN`).
- The focus ring, against every surface it can be drawn on, needs **3:1**
  (`NON_TEXT_CONTRAST_MIN`).

`defineTheme` measures the result including your overrides and throws a
`RangeError` naming every failing pair with its measured ratio:

```
RangeError: theme fails WCAG contrast after overrides:
light.primary-foreground on light.primary measures 1.37:1, needs 4.5:1
(oklch(0.62 0.19 292) on oklch(0.545 0.19 292))
```

A role value that is not a three-channel `oklch()` is a `TypeError` instead,
raised before any measurement:

```
TypeError: light.primary is not a three-channel oklch() value: #8855ff
```

`generateTheme` throws the same `RangeError` when no tone on a ramp can carry
either foreground, or when no ramp step clears 3:1 against every surface. Call
the emitters directly if you need to bypass the gate; nothing else does.

Two things the gate deliberately leaves alone. Border and input boundaries are
held in `UNGATED_BOUNDARY_PAIRS` rather than gated: the shipped `--border`
measures 1.33:1 on white, and the lightest neutral that clears 3:1 would turn
subtle hairlines into mid-grey outlines, so the decision is pending rather than
silently made. And `destructive`, `success` and `warning` have no system-colour
keyword under `forced-colors`, so they fall back to the plain text pair — carry
status in text or an icon, not colour alone, which WCAG 1.4.1 asks for anyway.

---

## The `ds` CLI

Installed as the `ds` bin. It runs in a consumer's repository as readily as in
this one.

```bash
ds build     # emit stylesheets, tokens.json and DESIGN.md
ds lint      # measure every contrast pair in the token set
ds diff      # report which emitted artifacts differ from those on disk
ds --help
```

| Option         | Default | Meaning                                |
| -------------- | ------- | -------------------------------------- |
| `--out <dir>`  | `dist`  | Where stylesheets and `tokens.json` go |
| `--root <dir>` | `.`     | Where `DESIGN.md` is written           |

`lint` exits non-zero and prints every offending pair. `diff` exits non-zero
and names each artifact that is stale or missing. Run `diff` in CI to keep the
emitted files in step with the token set.

`ds build` takes the generated `DESIGN.md`'s identity from the `package.json`
**beside `--root`**, not from this package — otherwise a consumer running it
would get this package's name in their own document. `name`, `description` and
`version` are read from that manifest, so the document tracks the published
version rather than a hand-maintained string. A missing or unreadable manifest
falls back to a generic identity, and a missing version falls back to `alpha`.

---

## DESIGN.md is output, never input

`DESIGN.md` is generated by `ds build`, committed, and compared byte-for-byte
by `ds diff`. It is never parsed back.

The format is a lossy view of these tokens: it has no notion of the three mode
states, and its exporters collapse OKLCH to sRGB hex — a round-trip this
palette cannot survive, because parts of it sit outside the sRGB gamut. It
exists for people and agents to read and for `design.md lint` to check. If a
value needs to change, change the token set and re-run `ds build`. Editing
`DESIGN.md` by hand only makes `ds diff` fail.

### What `emitDesignMd` takes

```ts
emitDesignMd(set: TokenSet, options: DesignMdOptions): string
```

| Option        | Required | Purpose                                                                 |
| ------------- | -------- | ----------------------------------------------------------------------- |
| `name`        | yes      | Document title and front-matter `name`.                                 |
| `description` | yes      | Front-matter `description` and the opening line under Overview.         |
| `version`     | no       | Front-matter `version`. Defaults to `alpha` when nothing supplies one.  |
| `omitted`     | no       | Sections this document leaves out, each with a reason.                  |
| `related`     | no       | Other documents describing the same system, as `{ label, path }` pairs. |

**Pass your own `omitted`.** It defaults to the three reasons that hold for
_this package_ — they talk about what "the package" ships, which reads as
nonsense in an application's document. That was a real defect in the
boilerplate app's generated document before it passed its own.

**`related` is the only cross-reference the format has.** It renders under
Overview as a plain link list, introduced by a line the emitter writes.

### One command, no install

Most people who want a document arrive through `react-components` or the React
adapter and never install this package. They do not need to:

```bash
yarn dlx -p @dhruv-m-patel/design-system ds design
yarn dlx -p @dhruv-m-patel/design-system ds design --brand 'oklch(0.58 0.13 220)'
yarn dlx -p @dhruv-m-patel/design-system ds design --check
```

The `-p` is required because the binary is `ds` and the package is
`@dhruv-m-patel/design-system`. `ds design` writes `DESIGN.md` and nothing else
— no stylesheets, no token file, no dependency, no lockfile entry.

If the package is already a dependency, drop the `yarn dlx -p ...` prefix and
run `yarn ds design` directly.

Reach for the emitter below only when one command is not enough, which in
practice means more than one palette — that needs the API, and so a real
`devDependency`.

### One document per palette

An application that ships more than one palette generates **one document per
token set**. Each palette is a separate `TokenSet` with its own gated values,
so each gets its own document, and `related` is how they point at each other.

The entry document at the repository root describes the palette `:root` serves
— the default brand — and links to the rest. **Do not also generate a separate
document for the default brand**: that writes the same palette twice.

```js
import { writeFileSync } from 'node:fs';
import { defineTheme, emitDesignMd } from '@dhruv-m-patel/design-system';

const [entryBrand, ...otherBrands] = brands;

writeFileSync(
  'DESIGN.md',
  emitDesignMd(defineTheme({ brand: entryBrand.brand }), {
    name,
    version,
    description: `${description} Ships ${brands.length} brand palettes; this document describes the default.`,
    omitted,
    related: otherBrands.map((entry) => ({
      label: `${entry.label} — ${entry.description}`,
      path: `docs/design/${entry.id}.md`,
    })),
  })
);

for (const entry of otherBrands) {
  writeFileSync(
    `docs/design/${entry.id}.md`,
    emitDesignMd(defineTheme({ brand: entry.brand }), {
      name: `${name} — ${entry.label}`,
      version,
      description: entry.description,
      omitted,
      related: [
        {
          label: 'Default — the palette :root serves',
          path: '../../DESIGN.md',
        },
        ...otherBrands
          .filter((other) => other.id !== entry.id)
          .map((other) => ({
            label: `${other.label} — ${other.description}`,
            path: `./${other.id}.md`,
          })),
      ],
    })
  );
}
```

Each secondary document links back to the entry document and sideways to its
siblings, so any one of them is a way in.

`boilerplates/web-app` is the worked example: three brand palettes from a
shared `brands.json`, one entry `DESIGN.md`, two linked documents under
`docs/design/`, and a `--check` mode that exits non-zero and names any file
that has drifted from its token set. It reads the brand list from the same
file as the component that switches between them, so a brand cannot exist in
the UI without a palette and a document. See
`boilerplates/web-app/scripts/build-brands.mjs`.

That generator also pairs the documents with the scoped stylesheets from
Path 3: the default brand emits both the unscoped `:root` block and its own
`:root[data-brand='default']` block, and every other brand emits only a scoped
block with `globals: false`. An app with no `data-brand` attribute still gets a
complete token set.

### Quoting in the generated front matter

Front matter is emitted already formatted, because `ds diff` and the
boilerplate's `--check` compare byte-for-byte. A scalar containing an
apostrophe and no double quote comes out **double-quoted**; everything else is
single-quoted, with any apostrophe doubled. Prettier rewrites a single-quoted
YAML scalar that contains an apostrophe, which would leave every generated
document permanently out of date against its own drift check, so the emitter
makes the same choice up front:

```yaml
---
version: '1.0.1'
name: 'web-app'
description: 'A boilerplate single-page SSR web app. Ships 3 brand palettes, switchable at runtime; this document describes the default.'
omitted:
  - section: typography
    reason: 'This app uses the one font family the design system ships and sets its own sizes with Tailwind.'
  - section: spacing
    reason: "Spacing comes from Tailwind's own scale, not from app tokens."
---
```

Match that in any example you write by hand.

---

## Exports

ESM only, Node 22 or newer.

```
@dhruv-m-patel/design-system              the isomorphic API — tokens, generators, emitters
@dhruv-m-patel/design-system/node         readTokenFile, defineThemeFromFile (imports node:fs)
@dhruv-m-patel/design-system/css/base.css      primitive ramps
@dhruv-m-patel/design-system/css/semantic.css  role tokens, three mode states
@dhruv-m-patel/design-system/css/preflight.css element defaults, @layer ds-base
@dhruv-m-patel/design-system/css/theme.css     Tailwind v4 bridge
@dhruv-m-patel/design-system/tokens.json       DTCG tokens
```

`css/theme.css` is for Tailwind v4 only. It maps `--color-<role>` to
`var(--<role>)` through `@theme inline`, so `.bg-primary` resolves to the live
token and a `data-theme` switch reaches utilities, and it declares
`@custom-variant dark`. It does not import `tailwindcss`; your application does
that.

## License

MIT
