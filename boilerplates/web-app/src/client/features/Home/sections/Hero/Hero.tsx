import {
  Badge,
  Button,
  H1,
  InlineCode,
  Lead,
  Muted,
  Small,
} from '@dhruv-m-patel/react-components';

const STATS = [
  { value: '6', label: 'packages wired' },
  { value: 'SSR', label: 'Vite + Express' },
  { value: 'OpenAPI', label: 'validated API' },
  { value: '0', label: 'runtime config' },
];

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b bg-gradient-to-b from-muted/50 to-background"
    >
      {/* Decorative grid wash, matching the restrained landing-page look. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,theme(colors.primary/8%),transparent_60%)]"
      />
      <div className="relative mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-6">
            Server-rendered &middot; Vite 6 &middot; Express
          </Badge>
          <H1 className="text-balance">
            One page that shows how every package fits together.
          </H1>
          <Lead className="mt-5 text-balance">
            A production-shaped starting point: SSR React on the front, an
            OpenAPI-validated JSON API behind it, and shared lint config across
            both halves.
          </Lead>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <a href="#components">Browse the components</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="/api/docs">Open the API docs</a>
            </Button>
          </div>
          <Muted className="mt-4 block">
            <Small>
              Copy <InlineCode>boilerplates/web-app</InlineCode>, swap the
              workspace versions, and <InlineCode>yarn dev</InlineCode>.
            </Small>
          </Muted>
        </div>

        <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              // flex-col-reverse keeps <dt> before <dd> in the DOM, as the spec
              // requires, while showing the value above the label. The label was
              // previously duplicated in an sr-only <dt>, which screen readers
              // announced twice.
              className="flex flex-col-reverse bg-background px-4 py-5 text-center"
            >
              <dt className="mt-1 text-xs text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="text-2xl font-semibold tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
