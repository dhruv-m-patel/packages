# web-app boilerplate

A single server-rendered page that wires together every package in this
monorepo. Copy the folder, swap the `workspace:^` versions for published ones,
and `yarn install`.

## Component convention

Every component is a folder of four files — component, stories, test, index:

```
SiteHeader/
├── SiteHeader.tsx          the component
├── SiteHeader.stories.tsx  fixtures + named stories
├── SiteHeader.test.tsx     imports the stories, asserts on them
└── index.ts                the public seam
```

Consumers import the folder, never the implementation file. Stories are the one
place fixture data is defined; tests import them, so the two cannot drift. There
is no Storybook dependency — the story files are plain CSF-shaped modules, so a
catalogue tool can be added later without rewriting them.

`CLAUDE.md` states this as a contract for AI agents working in this template.

## Layout

```
boilerplates/web-app/
├── api/
│   └── api.yaml              OpenAPI contract. Standalone so it can be linted
│                             or published independently of the server code.
├── src/
│   ├── client/               Everything that ships to the browser.
│   │   ├── index.html        SSR template. Vite's root is THIS directory.
│   │   ├── entry-client.tsx  hydrateRoot
│   │   ├── entry-server.tsx  render(url) -> { html, head }
│   │   ├── App.tsx           Providers only — wraps the active feature
│   │   ├── features/         One folder per feature/route
│   │   │   └── Home/
│   │   │       ├── Home.tsx          Page composition, reads as an outline
│   │   │       ├── Home.stories.tsx
│   │   │       ├── Home.test.tsx
│   │   │       ├── index.ts
│   │   │       └── sections/         One folder per section
│   │   │           └── Hero/
│   │   │               ├── Hero.tsx
│   │   │               ├── Hero.stories.tsx
│   │   │               ├── Hero.test.tsx
│   │   │               └── index.ts
│   │   ├── components/       Shared across features, same four-file shape
│   │   │                     (SiteHeader, SiteFooter)
│   │   ├── entry-server.test.ts  SSR contract, Node environment
│   │   └── styles/theme.css  Tailwind entry + library token sheet
│   └── server/               Everything that runs in Node.
│   │       ├── index.ts          configureApp + runApp (the entrypoint)
│       └── api/
│           ├── index.ts         express-app factory + validator wiring
│           ├── widgets.ts       Route handlers and their data
│           └── widgets.test.ts  Route tests (supertest)
├── vite.config.ts            Client + SSR builds, rooted at src/client
└── eslint.config.js          core for src/server, web for src/client
```

Where to add things:

| You want to… | Edit |
| --- | --- |
| Add a section to the home page | a folder under `src/client/features/Home/sections/`, then compose it in `Home.tsx` |
| Add another page | a new folder under `src/client/features/` |
| Add something shared across pages | `src/client/components/` |
| Add an API route | `src/server/api/`, and declare it in `api/api.yaml` |
| Change server wiring | `src/server/index.ts` |
| Add a browser-only widget | wrap it in `ClientOnly` from `@dhruv-m-patel/react-components` |
| Restyle tokens | `src/client/styles/theme.css` |

Build output lands in `dist/` (`client/` and `server/`) at the package root.
`src/` holds source only — production reads `dist/` and never `src/`. Vite's
root stays `src/client` so development transforms source directly, and
`src/server/index.ts` passes a mode-dependent `clientRoot` to match.

## What each package does here

| Package | Where it shows up |
| --- | --- |
| `@dhruv-m-patel/web-app` | `src/server/index.ts` (`configureApp`, `runApp`) and `vite.config.ts` (`getViteConfig`) |
| `@dhruv-m-patel/express-app` | `server.ts` — the `/api` sub-app, with OpenAPI validation and Swagger UI |
| `@dhruv-m-patel/react-components` | `src/client/features/Home/sections/` — the page, plus `src/client/styles/theme.css` |
| `@dhruv-m-patel/react-hooks` | `src/client/features/Home/sections/` — `useFetch`, `useInputState`, `useDebounce`, `useToggle`, `useInterval`, `useKeyPress`, `usePreviousValue`, `useOnline` |
| `@dhruv-m-patel/eslint-config-core` | `eslint.config.js` — Node rules for `src/server` / `vite.config.ts` |
| `@dhruv-m-patel/eslint-config-web` | `eslint.config.js` — React + a11y rules scoped to `src/client/**` |

Only notable features are demonstrated. The component library exports far more
than the dozen primitives used here.

## Running it

```bash
yarn install
yarn dev        # http://localhost:3000
```

| Route | Serves |
| --- | --- |
| `/` | The SSR page |
| `/api/widgets` | JSON, validated against `api.yaml` |
| `/api/widgets/:id` | Single widget, 404s with a schema-checked error body |
| `/api/docs` | Swagger UI |
| `/health` | `{ status: 'ok', appName }`, mounted by `configureApp` |

Production:

```bash
yarn build      # dist/{client,server}
yarn start      # serves the built output only
# or, in one step:
yarn serve      # build && start
```

`start` is `node dist/server/index.js` — plain JavaScript on plain node. There
is no `tsx`, TypeScript loader or bundler at runtime: `tsc` compiles the whole
server tree into `dist/server/`, so a deployment needs only `dist/`, `api/`,
`package.json` and a production `node_modules`. `src/` is never shipped.

The build runs in three stages, and the order matters — the Vite SSR stage
empties `dist/server`, so tsc must follow it:

| Stage | Tool | Output |
| --- | --- | --- |
| `build:client` | Vite | `dist/client/` — hashed, minified assets + `index.html` |
| `build:ssr` | Vite | `dist/server/entry-server.js` — minified SSR bundle |
| `build:server` | tsc | `dist/server/index.js`, `dist/server/api/*.js` |

Yarn 4 does not run `pre` scripts, so the chaining in `serve` is explicit.

What production gives you that `dev` does not:

| | dev | start |
| --- | --- | --- |
| Client JS/CSS | transformed per request by Vite | minified, content-hashed, gzipped |
| SSR bundle | `ssrLoadModule` per request | pre-built and minified (203 kB vs 366 kB unminified) |
| Express server | `tsx` transpiles on the fly | compiled to `dist/server/*.js`, run by plain `node` |
| Asset caching | none | `Cache-Control: public, max-age=31536000, immutable` |
| HMR client | injected | absent |

## Request flow

```
GET /api/widgets ──> web-app configureApp
                       │  cors, compression, cookies, body parsers,
                       │  morgan, requestTracing, /health
                       └─ setup(app)  ──> app.use(express-app app)
                                             ├─ /api/docs  (Swagger UI)
                                             └─ express-openapi-validator
                                                scoped to /api/* by servers:
                                                validates req AND res
GET /            ──> same stack; validator ignores non-/api paths, so the
                     request falls through setup() to the SSR catch-all
                       └─ vite.ssrLoadModule('src/client/entry-server.tsx')
                          render(url) -> { html, head }
                          injected into index.html placeholders
```

`setup` runs **before** the catch-all is installed. That ordering is what lets
`/api/*` match first while every other path reaches React.

## Three things worth knowing

**1. The API app is mounted at the root, not under `/api`.** `express-app`
hardcodes its Swagger route at `/api/docs`. Mounting its app with
`app.use('/api', apiApp)` would push that to `/api/api/docs`, so it is mounted
with `app.use(apiApp)` instead and the routes carry the `/api` prefix
themselves.

That works because `api/api.yaml` declares `servers: [{ url: /api }]`. The base
path tells express-openapi-validator that the spec governs `/api/*` and nothing
else, so any other path falls through to the SSR catch-all rather than being
rejected as `not found`. Verified: `/` and `/some/other/page` both return the
server-rendered page while `/api/widgets` is validated.

The base path is load-bearing for a second reason — the validator matches
against `req.originalUrl`, not a mount-stripped `req.url` (see
`openapi.metadata.js`). `express-app`'s `apiOptions` does not expose the
validator's `useRequestUrl` flag, so the spec has to carry the prefix.

**2. Two hooks must not reach the server render**, for different reasons on
Node 22:

- `useEventListener` takes `element: HTMLElement | Window = window` as a default
  argument. `window` is undefined in Node, so server rendering **throws**
  `window is not defined`.
- `useOnline` calls `useState(navigator.onLine)`. Node 22 *does* define a global
  `navigator`, so this does **not** throw — `onLine` is `undefined`, the server
  renders the offline branch, and the client then renders the online branch.
  That is a hydration mismatch, not a crash.

Both sit behind `ClientOnly` from `@dhruv-m-patel/react-components`, and
`src/client/entry-server.test.ts` guards it.
Every other hook in the package reaches for the DOM only inside `useEffect` and
server-renders fine.

**3. Tailwind must be told to scan the component library.**
`react-components` is consumed pre-built, so its utility classes live in
`dist/`. Without this line in `src/styles.css` the components render
structurally but lose most of their styling:

```css
@source '../node_modules/@dhruv-m-patel/react-components/dist';
```

## Not wired up

`boilerplates/` is not in the root `workspaces` array, matching the other
boilerplates, so this template is not installed, built, linted or tested by CI.
Add `boilerplates/web-app` to `workspaces` if you want turbo to cover it.
