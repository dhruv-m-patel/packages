# web-app boilerplate

A single server-rendered page that wires together every package in this
monorepo. Copy the folder, swap the `workspace:^` versions for published ones,
and `yarn install`.

## What each package does here

| Package | Where it shows up |
| --- | --- |
| `@dhruv-m-patel/web-app` | `server.ts` (`configureApp`, `runApp`) and `vite.config.ts` (`getViteConfig`) |
| `@dhruv-m-patel/express-app` | `server.ts` — the `/api` sub-app, with OpenAPI validation and Swagger UI |
| `@dhruv-m-patel/react-components` | `src/App.tsx` — the page, plus `src/styles.css` for the theme sheet |
| `@dhruv-m-patel/react-hooks` | `src/App.tsx` — `useFetch`, `useInputState`, `useDebounce`, `useToggle`, `useOnline` |
| `@dhruv-m-patel/eslint-config-core` | `eslint.config.js` — Node rules for `server.ts` / `vite.config.ts` |
| `@dhruv-m-patel/eslint-config-web` | `eslint.config.js` — React + a11y rules scoped to `src/**` |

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
| `/api/api/docs` | Swagger UI (see the caveat below) |
| `/health` | `{ status: 'ok', appName }`, mounted by `configureApp` |

Production:

```bash
yarn build      # dist/client + dist/server
yarn start
```

## Request flow

```
GET /api/widgets ──> web-app configureApp
                       │  cors, compression, cookies, body parsers,
                       │  morgan, requestTracing, /health
                       └─ setup(app)  ──> app.use('/api', express-app app)
                                             └─ express-openapi-validator
                                                validates req AND res
GET /            ──> same stack, falls through setup() to the SSR catch-all
                       └─ vite.ssrLoadModule('src/entry-server.tsx')
                          render(url) -> { html, head }
                          injected into index.html placeholders
```

`setup` runs **before** the catch-all is installed. That ordering is what lets
`/api/*` match first while every other path reaches React.

## Three things worth knowing

**1. Swagger lands at `/api/api/docs`.** `express-app` hardcodes its Swagger
route at `/api/docs`, and this app is mounted at `/api`, so the prefix appears
twice. Mounting at the root would fix the URL but would put
express-openapi-validator in front of the SSR routes, where it rejects any path
absent from the spec. Keeping the validator scoped to the `/api` subtree is
worth the ugly docs URL.

For the same reason the paths in `api.yaml` are written **without** the `/api`
prefix: Express strips the mount path before the validator sees the request.

**2. Two hooks cannot be server-rendered.** `useOnline` calls
`useState(navigator.onLine)` during render, and `useEventListener` has
`element: HTMLElement | Window = window` as a default argument — both are
evaluated while rendering, so both throw on the server. Anything using them sits
behind `src/ClientOnly.tsx`. Every other hook in the package only reaches for
the DOM inside `useEffect` and server-renders fine.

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
