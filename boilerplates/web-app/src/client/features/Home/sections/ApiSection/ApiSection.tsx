import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  H2,
  InlineCode,
  Input,
  Label,
  Muted,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@dhruv-m-patel/react-components';
import {
  useDebounce,
  useFetch,
  useInputState,
} from '@dhruv-m-patel/react-hooks';

interface Widget {
  id: string;
  name: string;
  category: string;
  status: 'stable' | 'beta' | 'deprecated';
  downloads: number;
}

const STATUS_VARIANT = {
  stable: 'default',
  beta: 'secondary',
  deprecated: 'destructive',
} as const;

export default function ApiSection() {
  const { data, loading, error } = useFetch<{ widgets: Widget[] }>(
    '/api/widgets'
  );
  const [query, onQueryChange] = useInputState('', false);
  const debouncedQuery = useDebounce(query, 250);

  const widgets = (data?.widgets ?? []).filter((w) =>
    `${w.name} ${w.category}`
      .toLowerCase()
      .includes(debouncedQuery.toLowerCase())
  );

  return (
    <section id="api" className="scroll-mt-20 border-y bg-muted/30 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <H2>The API behind this page</H2>
          <Muted className="mt-3 block">
            Served by <InlineCode>@dhruv-m-patel/express-app</InlineCode> and
            validated against <InlineCode>api/api.yaml</InlineCode> on both the
            request and the response. Fetched with{' '}
            <InlineCode>useFetch</InlineCode>.
          </Muted>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <CardTitle className="text-base">GET /api/widgets</CardTitle>
                  <CardDescription>
                    {loading
                      ? 'Loading…'
                      : `${widgets.length} of ${data?.widgets.length ?? 0} shown`}
                  </CardDescription>
                </div>
                <div className="w-full max-w-56 space-y-1.5">
                  <Label htmlFor="api-filter" className="text-xs">
                    Filter
                  </Label>
                  <Input
                    id="api-filter"
                    value={query}
                    onChange={onQueryChange}
                    placeholder="name or category"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive">
                  <AlertTitle>Request failed</AlertTitle>
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              )}

              {loading && (
                <div className="space-y-2">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-4/5" />
                </div>
              )}

              {!loading && !error && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Component</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Downloads</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {widgets.map((w) => (
                      <TableRow key={w.id}>
                        <TableCell className="font-medium">{w.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {w.category}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_VARIANT[w.status]}>
                            {w.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {w.downloads.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                    {widgets.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Muted>Nothing matches that filter.</Muted>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Try it directly</CardTitle>
              <CardDescription>
                Every route is schema-checked, including the error body.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { href: '/api/widgets', label: 'GET /api/widgets' },
                {
                  href: '/api/widgets/button',
                  label: 'GET /api/widgets/button',
                },
                {
                  href: '/api/widgets/nope',
                  label: 'GET /api/widgets/nope → 404',
                },
                { href: '/api/docs', label: 'Swagger UI' },
                { href: '/health', label: 'GET /health' },
              ].map((link) => (
                <Button
                  key={link.href}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start font-mono text-xs"
                  asChild
                >
                  <a href={link.href}>{link.label}</a>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
