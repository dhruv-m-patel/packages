# CLAUDE.md — web-app boilerplate

Contract for AI agents working in `boilerplates/web-app`. Read this before
adding or moving any file here. It overrides general habits; where it is silent,
fall back to the repo root `CLAUDE.md`.

## Non-negotiable: folder-per-component

Every `.tsx` component lives in its own folder with exactly four files:

```
ComponentName/
├── ComponentName.tsx          the component, default export
├── ComponentName.stories.tsx  fixtures + named story exports
├── ComponentName.test.tsx     imports the stories, asserts on them
└── index.ts                   export { default } from './ComponentName';
```

Rules:

- **Never import the implementation file across a folder boundary.** Consumers
  import the folder (`import SiteHeader from '../SiteHeader'`), which resolves
  through `index.ts`. Only the three sibling files may import
  `./ComponentName`.
- **`index.ts` is the seam.** It is a one-line re-export today. When a component
  later needs wiring (a context, a data hook, a provider), that wiring goes in
  `index.ts` so the component file stays presentational and story-able.
- **Stories own the fixtures.** Props, seed data, and stubs are defined in the
  stories file and exported. The test imports them. Never duplicate fixture data
  into a test — if the test needs a value, export it from the stories file.
- **Tests import stories, not the component**, wherever a story already covers
  the case. That is what keeps the two from drifting.
- A component with no behaviour still gets all four files. The story is the
  render contract.

Adding a component without its stories and test is incomplete work. Do not do
it and note it as a follow-up.

## Where files go

| Thing                  | Location                                                            |
| ---------------------- | ------------------------------------------------------------------- |
| Shared across features | `src/client/components/<Name>/`                                     |
| Belongs to one page    | `src/client/features/<Feature>/sections/<Name>/`                    |
| A page itself          | `src/client/features/<Feature>/` (`<Feature>.tsx` + the four files) |
| Server entrypoint      | `src/server/index.ts`                                               |
| API routes             | `src/server/api/<resource>.ts`                                      |
| API contract           | `api/api.yaml`                                                      |
| Browser-only widget    | wrap it in `ClientOnly` from `@dhruv-m-patel/react-components`      |

Promote a component from `sections/` to `components/` the moment a second
feature needs it. Do not import across features.

## Tests

- **Co-located, always.** A test sits beside its subject. There is no `tests/`
  directory; do not create one.
- **API routes** are tested with `supertest` against `createApiApp`, in
  `src/server/api/<resource>.test.ts`. Cover the success shape, the error shape,
  and that the validator refuses an undeclared path.
- **Component tests opt into jsdom** with a first-line docblock:
  `// @vitest-environment jsdom`. The Vitest default is `node` on purpose.
- **Never change the default environment to jsdom.** `entry-server.test.ts`
  asserts that browser globals stay out of the server render. Under jsdom
  `window` exists, so those guards would pass while testing nothing.
- New jsdom gaps get stubbed in `vitest.setup.ts`, guarded by
  `typeof window !== 'undefined'`, with a comment saying which library needs it.
  `matchMedia` and `ResizeObserver` are already stubbed.

## SSR constraints

- `src/client/entry-server.tsx` must keep exporting
  `render(url) => { html, head }`. That signature is the contract
  `@dhruv-m-patel/web-app` calls.
- Anything touching `window`, `navigator`, or timers during render goes behind
  `ClientOnly` from `@dhruv-m-patel/react-components`. `useEventListener`
  throws on the server; `useOnline` does not throw but causes a hydration
  mismatch.
- Vite's root is `src/client`, and `configureApp` derives every production path
  from it. Build output therefore lands in `src/client/dist/`. Do not "fix" that
  by moving `dist` to the package root — it would break the production template
  lookup.

## Styling

- Tailwind v4, entry at `src/client/styles/theme.css`.
- The `@source` lines pointing at `react-components/dist` are load-bearing. The
  library is consumed pre-built, so without them Tailwind generates none of its
  utility classes and the UI silently renders unstyled. Both a local and a
  hoisted path are listed because package managers differ.

## Verifying

Run from the repo root. All four must pass before a change is considered done:

```bash
yarn workspace web-app run typecheck
yarn workspace web-app run lint
yarn workspace web-app run test
yarn workspace web-app run build
```

Rendering is not provable by the build alone. For any change to styling or page
structure, start the server and look at it:

```bash
yarn workspace web-app run dev     # or: build && start
```

## Dependencies

This is a template; every dependency added here is inherited by everyone who
copies it. Do not add one without a reason that survives the question "would a
consumer of this template want this?". Storybook was deliberately **not**
added — the story files are plain CSF-shaped modules so a catalogue tool can be
introduced later without rewriting them.
