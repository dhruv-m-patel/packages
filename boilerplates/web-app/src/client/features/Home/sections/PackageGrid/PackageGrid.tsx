import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  H2,
  InlineCode,
  Muted,
} from '@dhruv-m-patel/react-components';

interface PackageCard {
  name: string;
  role: string;
  description: string;
  usedIn: string;
  kind: 'runtime' | 'tooling';
}

const PACKAGES: PackageCard[] = [
  {
    name: 'web-app',
    role: 'SSR server',
    description:
      'configureApp wires Express + Vite middleware SSR; runApp listens. getViteConfig seeds the client build.',
    usedIn: 'src/server/index.ts, vite.config.ts',
    kind: 'runtime',
  },
  {
    name: 'express-app',
    role: 'JSON API',
    description:
      'configureApp with apiOptions turns on express-openapi-validator for requests and responses, plus Swagger UI.',
    usedIn: 'src/server/api/',
    kind: 'runtime',
  },
  {
    name: 'react-components',
    role: 'UI library',
    description:
      'Radix-backed primitives on Tailwind v4 with an OKLCH token sheet and a ThemeProvider for light/dark.',
    usedIn: 'src/client/features/Home/sections/',
    kind: 'runtime',
  },
  {
    name: 'react-hooks',
    role: 'Behaviour',
    description:
      'Typed hooks for fetching, debouncing, toggling, key presses and connectivity.',
    usedIn: 'src/client/features/Home/sections/',
    kind: 'runtime',
  },
  {
    name: 'eslint-config-core',
    role: 'Lint (Node)',
    description:
      'Flat ESLint 9 base for TypeScript. Applied to the server half of this app.',
    usedIn: 'eslint.config.js',
    kind: 'tooling',
  },
  {
    name: 'eslint-config-web',
    role: 'Lint (React)',
    description:
      'Extends core with react, react-hooks and jsx-a11y. Scoped to src/client.',
    usedIn: 'eslint.config.js',
    kind: 'tooling',
  },
];

export default function PackageGrid() {
  return (
    <section
      id="packages"
      className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <div className="max-w-2xl">
        <H2>Six packages, one app</H2>
        <Muted className="mt-3 block">
          Four run at runtime, two shape the tooling. Each card names the file
          where you can read the integration.
        </Muted>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <Card key={pkg.name} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-base">{pkg.name}</CardTitle>
                <Badge
                  variant={pkg.kind === 'runtime' ? 'default' : 'outline'}
                  className="shrink-0"
                >
                  {pkg.role}
                </Badge>
              </div>
              <CardDescription>{pkg.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <InlineCode className="text-xs">{pkg.usedIn}</InlineCode>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
