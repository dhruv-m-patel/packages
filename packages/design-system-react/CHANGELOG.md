# @dhruv-m-patel/design-system-react

## 1.0.0

### Major Changes

- 35ab7e2: Add the design system: a framework-agnostic token package and its React bindings.

  Both publish at 1.0.0 rather than a 0.x. The boilerplate app in this repository
  consumes them end to end — three generated brand palettes switched at runtime,
  light and dark inside each, tokens arriving through the component library's
  stylesheet and the adapter's own — so the adoption surface is exercised rather
  than assumed, and the API is what a 1.x should commit to.

  `@dhruv-m-patel/design-system` takes one brand colour and generates a full OKLCH
  palette — primitive ramps, 23 semantic roles, and shape and motion dimensions —
  with every colour gamut-mapped into sRGB and every text pair checked against
  WCAG 4.5:1 and the focus ring against 3:1. A palette that cannot pass throws at
  build time rather than shipping. It has no React and no Tailwind dependency, one
  runtime dependency, and ships CSS, a DTCG token file, a Tailwind adapter and a
  `ds` CLI. A plain HTML page with one `<link>` to the emitted `semantic.css`
  renders correct light and dark with no JavaScript: mode is handled in three CSS
  states rather than a render-blocking script, so the first paint is already right.

  `@dhruv-m-patel/design-system-react` adds `ThemeProvider`, `ThemeScope` and
  `useTheme`. It ships its own stylesheet at `./styles`, so it can be adopted on
  its own without the component library and without Tailwind. `ThemeProvider`
  renders no DOM node and writes `data-theme` on the document element, which means
  anything rendered through a portal is themed too.

### Patch Changes

- Updated dependencies [35ab7e2]
  - @dhruv-m-patel/design-system@1.0.0
