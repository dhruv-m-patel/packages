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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  H1,
  H2,
  Input,
  InlineCode,
  Label,
  Lead,
  Muted,
  P,
  Separator,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ThemeProvider,
  useTheme,
} from '@dhruv-m-patel/react-components';
import {
  useDebounce,
  useFetch,
  useInputState,
  useOnline,
  useToggle,
} from '@dhruv-m-patel/react-hooks';
import ClientOnly from './ClientOnly';

interface Widget {
  id: string;
  name: string;
  status: 'stable' | 'beta' | 'deprecated';
  downloads: number;
}

const STATUS_VARIANT = {
  stable: 'default',
  beta: 'secondary',
  deprecated: 'destructive',
} as const;

/** Theme switch. `useTheme` comes from the component library, not the hooks package. */
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // `theme` can be 'system'; `resolvedTheme` is always 'light' | 'dark'.
  const isDark = resolvedTheme === 'dark';
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="theme" className="text-sm">
        Dark
      </Label>
      <Switch
        id="theme"
        checked={isDark}
        onCheckedChange={(next) => setTheme(next ? 'dark' : 'light')}
      />
    </div>
  );
}

/** `useOnline` reads navigator during render, so it must stay client-only. */
function OnlineBadge() {
  const online = useOnline();
  return (
    <Badge variant={online ? 'default' : 'destructive'}>
      {online ? 'online' : 'offline'}
    </Badge>
  );
}

/**
 * The full stack in one component: `useFetch` calls the express-app sub-app at
 * /api/widgets, which express-openapi-validator validates against api.yaml on
 * both request and response. Loading uses Skeleton, failure uses Alert.
 * `useInputState` + `useDebounce` filter the result without refetching.
 */
function WidgetTable() {
  const { data, loading, error } = useFetch<{ widgets: Widget[] }>(
    '/api/widgets'
  );
  const [query, onQueryChange] = useInputState('', false);
  const debouncedQuery = useDebounce(query, 250);

  const widgets = (data?.widgets ?? []).filter((w) =>
    w.name.toLowerCase().includes(debouncedQuery.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Live data from the API</CardTitle>
        <CardDescription>
          Served by <InlineCode>@dhruv-m-patel/express-app</InlineCode> mounted
          at <InlineCode>/api</InlineCode>, fetched with{' '}
          <InlineCode>useFetch</InlineCode>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="filter">Filter</Label>
          <Input
            id="filter"
            placeholder='Try "dialog"'
            value={query}
            onChange={onQueryChange}
          />
          <Muted>
            Debounced 250ms via <InlineCode>useDebounce</InlineCode>.
          </Muted>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Request failed</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-2/3" />
          </div>
        )}

        {!loading && !error && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Downloads</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {widgets.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="font-medium">{w.name}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[w.status]}>{w.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {w.downloads.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
              {widgets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Muted>No components match that filter.</Muted>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

/** `useToggle` driving a Radix-backed Dialog. */
function DialogDemo() {
  const [open, toggleOpen] = useToggle(false);
  return (
    <Dialog open={open} onOpenChange={toggleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Open a dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rendered on the client</DialogTitle>
          <DialogDescription>
            Open state is held by <InlineCode>useToggle</InlineCode> from
            @dhruv-m-patel/react-hooks. The page itself was server-rendered.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
            <span className="font-semibold">web-app boilerplate</span>
            <div className="flex items-center gap-4">
              <ClientOnly fallback={<Badge variant="secondary">…</Badge>}>
                <OnlineBadge />
              </ClientOnly>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl space-y-12 px-6 py-16">
          <section className="space-y-4">
            <Badge variant="secondary">
              SSR &middot; Vite &middot; Express
            </Badge>
            <H1>One page, every package.</H1>
            <Lead>
              A server-rendered React page assembled from the four runtime
              packages in this monorepo, linted by the two config packages.
            </Lead>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <a href="/api/widgets">View the API response</a>
              </Button>
              <DialogDemo />
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <H2>What this page proves</H2>
            <P>
              The HTML you first received was rendered on the server by{' '}
              <InlineCode>@dhruv-m-patel/web-app</InlineCode>, then hydrated.
              Everything interactive below runs in the browser.
            </P>
            <WidgetTable />
          </section>

          <Separator />

          <footer className="space-y-1">
            <Muted>
              Read <InlineCode>readme.md</InlineCode> for the request flow and
              the two SSR gotchas this boilerplate works around.
            </Muted>
          </footer>
        </main>
      </div>
    </ThemeProvider>
  );
}
