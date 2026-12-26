# CLAUDE.md — design-system-react

**This file is a contract, not advice.** It records the decisions in this
package that look arbitrary and are not. Agents working here follow it exactly;
a change that violates it is incomplete, not a stylistic difference.

Precedence: this file wins inside `packages/design-system-react`. The repo root
`CLAUDE.md` governs everything it does not mention.

---

## 1. What this package is

React bindings over `@dhruv-m-patel/design-system`. Two components, two hooks,
one stylesheet, and a few re-exports from the core so a consumer never has to
install it directly.

**Standalone adoption is a first-class path.** A consumer may install only this
package — no `react-components`, no core, no Tailwind. Every change is judged
against that reader. Anything that only works because `react-components` is also
present is a defect here.

```
packages/design-system-react/
├── src/
│   ├── index.ts                        the public surface. Nothing else is public.
│   ├── components/
│   │   ├── ThemeProvider/              mode on the document
│   │   └── ThemeScope/                 mode on a subtree
│   ├── theme/
│   │   ├── types.ts                    ThemeMode, ResolvedTheme, ThemeContextValue
│   │   ├── useTheme.ts                 context reader; throws outside a provider
│   │   ├── system-theme.ts             useSystemTheme, SSR-safe
│   │   └── resolve-overrides.ts        the per-mode contrast gate
│   └── styles/
│       ├── theme.css                   three @imports; the shipped source
│       └── stylesheet.test.ts          pins what `/styles` gives a consumer
├── scripts/
│   ├── compile-styles.mjs              inlines the core CSS. Shared with the test.
│   ├── build-styles.mjs                writes dist/styles/theme.css
│   └── build-designmd.mjs              generates DESIGN.md; --check is the drift gate
├── DESIGN.md                           generated, committed, drift-gated
├── CLAUDE.md
└── README.md
```

Each component is a folder of four files — `<Name>.tsx`, `<Name>.stories.tsx`,
`<Name>.test.tsx`, `index.ts` — matching the convention elsewhere in this repo.
Keep it.

---

## 2. ThemeProvider and ThemeScope are not interchangeable

Know which one a change belongs in before touching either.

**`ThemeProvider` owns the document.** It renders no DOM node of its own; its
children are its output, in server markup too. The mode is written to
`document.documentElement` as `data-theme`, and in `system` mode the attribute is
**removed**, not set to `'system'`, which hands the decision back to
`prefers-color-scheme`. It is the only source of `useTheme`.

**`ThemeScope` owns a subtree.** It renders a real element and writes all 23 role
properties onto it inline. It never touches `documentElement` and provides no
context.

Two tests exist specifically to stop this blurring:
`ThemeProvider.test.tsx` asserts `container.firstElementChild` is the child
itself and that the container holds zero `div`s; `ThemeScope.test.tsx` asserts
`documentElement` has no `data-theme` after a scope renders. Do not loosen
either.

### Why ThemeScope re-declares every role

`semantic.css` scopes its mode blocks to `:root`. No element below `<html>` can
match that selector, so a scope element that only set `data-theme` would style
nothing at all — not even itself. Writing the roles inline is what makes the
boundary element themed, rather than only the things inside it. A scope that
declares a subset would silently inherit the rest from the document and mix two
modes.

---

## 3. Overrides go on documentElement. Portals are the reason.

`ThemeProvider` used to wrap children in a `<div>` carrying the override custom
properties inline. That was wrong, and the bug it caused is the reason the
current shape looks odd.

A React portal moves the node out from under the component that rendered it.
Every Radix overlay is a portal — so every Dialog, Popover, Tooltip and Toast
mounted **outside** that wrapper div, inherited nothing from it, and silently
fell back to the unoverridden palette. The app looked themed until a modal
opened.

Overrides now go on `documentElement`, which portalled content inherits from no
matter where in the tree it was rendered. `ThemeProvider.test.tsx` proves it:
it renders a portal into `document.body`, asserts the portalled node is outside
the provider's subtree, and asserts `documentElement` carries the property.

The same reasoning cuts the other way for `ThemeScope`. Content a scope renders
through a portal **escapes the scope**, because the portal moves it out from
under the scope element. That is inherent, not a bug to fix. When overlays have
to follow the theme, theme the document.

**Do not reintroduce a wrapper element in `ThemeProvider` for any reason.**

---

## 4. `./styles` is required, and a consumer will forget it

`import '@dhruv-m-patel/design-system-react/styles'` is the difference between a
themed app and an unstyled one. Without it `ThemeProvider` writes
`data-theme="dark"` onto a document where no rule reads that attribute and no
custom property is defined — everything renders, nothing is styled, and nothing
errors. Say so explicitly in any documentation you touch.

The shipped file is built, not copied. `src/styles/theme.css` imports the three
core stylesheets by package specifier, which a bundler resolves — but a bare
specifier is not valid CSS, so a consumer loading the file through a plain
`<link>` would get three dead imports. `compile-styles.mjs` inlines them and
throws if any `@import` survives. That module is shared with
`stylesheet.test.ts` so the test never needs `dist/` to exist; keep that sharing.

Cascade order is deliberate: `base.css` (primitives) then `semantic.css` (roles,
all three mode states) then `preflight.css` (element defaults in
`@layer ds-base`, so a consumer's own rules win without `!important`). Roles are
unlayered so a consumer's `:root` declarations win on source order.

The Tailwind adapter (`css/theme.css`) is **excluded on purpose**. This package
binds React, not Tailwind. `stylesheet.test.ts` asserts the shipped CSS contains
no `@theme`, no `--color-primary` and no `@custom-variant`. Adding the adapter
would give standalone consumers a Tailwind dependency they never asked for.
`package.json` carries no Tailwind dependency of any kind — keep it that way.

`sideEffects` is `["**/*.css"]`, which is what stops a bundler tree-shaking the
stylesheet import away.

---

## 5. The gate is per mode, and it falls back rather than throws

`resolve-overrides.ts` is the subtle file in this package. Read it before
changing anything about overrides.

**One mode at a time.** `resolveOverrides(overrides, mode)` passes the overrides
under a single mode key. A value can be valid in one mode and invalid in the
other — no single `ring` clears 3:1 against both white and dark `muted`, measured
— so gating both together would reject a value that is correct for the mode on
screen. The gates re-run when the mode changes.

**A contrast failure is absorbed.** `defineTheme` throws `RangeError` when the
result fails a floor. `resolveOverrides` catches it, then re-adds roles one at a
time, keeping each only while the gates still pass. The failing role falls back
to the generated default; every other override survives. Nothing propagates.
A user toggling the theme must not crash the host app mid-session.

**A malformed value is rethrown.** `defineTheme` throws `TypeError` for a value
that is not a three-channel `oklch()` string. `resolveOverrides` rethrows
anything that is not a `RangeError`. `'#7c3aed'` where an `oklch()` belongs is a
mistake to fix, not a tradeoff to absorb — do not widen the catch to swallow it.

**The warning is development-only.** `warnDropped` names the refused roles once
and returns early when `process.env.NODE_ENV === 'production'`. `ThemeProvider`
calls it; `ThemeScope` uses `resolveOverrides(...).set` and does not. Leave that
asymmetry alone unless you also update the tests that depend on it.

The role-at-a-time loop is order-dependent by nature: an earlier accepted role
can be what makes a later one fail. It is deterministic for a given object, which
is what the behaviour needs. Do not "fix" it into something order-independent
without a test that says why.

---

## 6. The `overrides` prop is deprecated and still has to work

`ThemeProviderProps.overrides` carries `@deprecated`. It stays:

- It re-runs the contrast gates on every render.
- It lands in an effect, which is after the first paint.

`defineTheme` at build time avoids both, and `ThemeScope` avoids them for a
subtree. Documentation should prefer those.

Removing the prop would force a major bump on every `react-components` consumer,
so it is an alias, not a legacy branch. `ThemeProvider.test.tsx` covers it
directly. Do not delete it, and do not quietly change what it does.

---

## 7. Constraints that outrank preference

- **`src/index.ts` is the whole public surface.** `roleOrder`,
  `defaultTokenSet`, `resolveOverrides` and `warnDropped` are used internally and
  are not exported. Never document them as public API.
- **`@dhruv-m-patel/design-system/node` must not be re-exported.** It imports
  `node:fs`; re-exporting it breaks every browser bundle. The core barrel is
  browser-safe precisely because it makes the same exclusion.
- **`useSystemTheme` reads through `useSyncExternalStore`, never an effect.** An
  effect resolves the preference one paint late, which is the flash this avoids.
  `getServerSnapshot` returns `'light'` because that is what `:root` paints
  unconditionally — do not change it to `'dark'` or make it throw.
- **`theme` and `resolvedTheme` are different fields.** `theme` can be
  `'system'`; `resolvedTheme` is always `'light'` or `'dark'`. Never collapse
  them.
- **`localStorage` access is wrapped in `try`/`catch` on both read and write.**
  Private mode and blocked cookies throw. A stored value that is not one of the
  three modes is discarded.
- **`useTheme` throws outside a provider**, with the message the test pins. Do
  not soften it into a silent default — a component themed by nothing is harder
  to debug than a thrown error.
- **`ThemeScope` merges `style` after the role properties**, so a caller cannot
  clobber a role by accident. Keep that order.
- **`DESIGN.md` is generated output.** `build-designmd.mjs` emits it from
  `defaultTokenSet()` through the core's emitter, and `--check` exits 1 on any
  difference. Never hand-edit it; never write a parser that reads one back into
  tokens. A consumer's own `DESIGN.md` is not an input to anything in this
  package.

---

## 8. Prohibited

Any of these means the change is rejected, whether or not it works:

- Reintroducing a wrapper element in `ThemeProvider`.
- Setting `data-theme="system"` instead of removing the attribute.
- Writing overrides to a wrapper instead of `documentElement`.
- Gating overrides against both modes at runtime.
- Letting a contrast `RangeError` escape `resolveOverrides`.
- Catching a non-`RangeError` in `resolveOverrides`.
- Adding Tailwind — as a dependency, a peer, or content in the shipped CSS.
- Adding an `@import` to the shipped stylesheet that `compile-styles.mjs` cannot
  inline.
- Exporting an internal from `src/index.ts` to make a test or a doc easier.
- Hand-editing `DESIGN.md`.
- Documenting standalone use as a fallback, or pointing a standalone reader at
  another package's README for a step they need.

---

## 9. Definition of done

```bash
yarn workspace @dhruv-m-patel/design-system-react run typecheck
yarn workspace @dhruv-m-patel/design-system-react run lint
yarn workspace @dhruv-m-patel/design-system-react run test
yarn workspace @dhruv-m-patel/design-system-react run build
yarn workspace @dhruv-m-patel/design-system-react run design:lint
```

For any change to theming behaviour, a green suite is not sufficient evidence.
Open the stories and look at both modes:

```bash
yarn workspace @dhruv-m-patel/design-system-react run storybook   # :6009
```

---

## Generating a DESIGN.md

A consumer of this package does not install `@dhruv-m-patel/design-system` to
get a document. The generator runs from the registry:

```bash
yarn dlx -p @dhruv-m-patel/design-system ds design
yarn dlx -p @dhruv-m-patel/design-system ds design --check   # CI, exits 1 on drift
```

The `-p` is required because the binary is `ds` and the package is
`@dhruv-m-patel/design-system`. Never advise `yarn add -D` for this. The tokens
already arrive through this package's own stylesheet, and holding the core as
well means importing tokens from two places.

`DESIGN.md` is output. Nothing in this package reads it, and a consumer's own
document is never an input.
