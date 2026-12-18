import { useState } from 'react';
import {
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
  Muted,
} from '@dhruv-m-patel/react-components';
import {
  useDebounce,
  useInputState,
  useInterval,
  useKeyPress,
  usePreviousValue,
  useToggle,
} from '@dhruv-m-patel/react-hooks';
import ClientOnly from '../../../../components/ClientOnly';

function HookCard({
  name,
  signature,
  children,
}: {
  name: string;
  signature: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">{name}</CardTitle>
        <CardDescription>
          <InlineCode className="text-xs">{signature}</InlineCode>
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-20">{children}</CardContent>
    </Card>
  );
}

function DebounceDemo() {
  const [value, onChange] = useInputState('', false);
  const debounced = useDebounce(value, 400);
  return (
    <div className="space-y-2">
      <Input value={value} onChange={onChange} placeholder="Type quickly…" />
      <Muted className="text-xs">
        settled: <InlineCode>{debounced || '—'}</InlineCode>
      </Muted>
    </div>
  );
}

function PreviousValueDemo() {
  const [count, setCount] = useState(0);
  const previous = usePreviousValue(count);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setCount((c) => c + 1)}
        >
          Increment
        </Button>
        <Badge variant="secondary">now {count}</Badge>
        <Badge variant="outline">before {previous ?? '—'}</Badge>
      </div>
    </div>
  );
}

function IntervalDemo() {
  const [ticks, setTicks] = useState(0);
  useInterval(() => setTicks((t) => t + 1), 1000);
  return (
    <div className="space-y-1">
      <span className="text-2xl font-semibold tabular-nums">{ticks}</span>
      <Muted className="block text-xs">seconds since hydration</Muted>
    </div>
  );
}

function KeyPressDemo() {
  const pressed = useKeyPress('k');
  return (
    <div className="space-y-2">
      <Badge variant={pressed ? 'default' : 'outline'}>
        {pressed ? 'k is down' : 'press k'}
      </Badge>
      <Muted className="block text-xs">
        Track any key to build shortcut affordances.
      </Muted>
    </div>
  );
}

function ToggleDemo() {
  const [on, toggle] = useToggle(false);
  return (
    <div className="flex items-center gap-3">
      <Button size="sm" variant={on ? 'default' : 'outline'} onClick={toggle}>
        {on ? 'On' : 'Off'}
      </Button>
      <Muted className="text-xs">one setter, no boilerplate</Muted>
    </div>
  );
}

export default function HooksShowcase() {
  return (
    <section id="hooks" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
      <div className="max-w-2xl">
        <H2>Hooks</H2>
        <Muted className="mt-3 block">
          Live demos from{' '}
          <span className="font-medium">@dhruv-m-patel/react-hooks</span>. Each
          card is interactive once the page hydrates.
        </Muted>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <HookCard name="useDebounce" signature="(value, delayMs) => value">
          <DebounceDemo />
        </HookCard>
        <HookCard
          name="usePreviousValue"
          signature="(value) => prev | undefined"
        >
          <PreviousValueDemo />
        </HookCard>
        <HookCard name="useToggle" signature="(init) => [bool, () => void]">
          <ToggleDemo />
        </HookCard>
        <HookCard name="useInterval" signature="(fn, intervalMs) => void">
          {/* Timer only starts in the browser, so render it client-side. */}
          <ClientOnly fallback={<Muted className="text-xs">waiting…</Muted>}>
            <IntervalDemo />
          </ClientOnly>
        </HookCard>
        <HookCard name="useKeyPress" signature="(key) => bool">
          <ClientOnly fallback={<Badge variant="outline">press k</Badge>}>
            <KeyPressDemo />
          </ClientOnly>
        </HookCard>
        <HookCard
          name="useInputState"
          signature="(init, trim?) => [v, onChange]"
        >
          <Muted className="text-xs">
            Powers the debounce card and the API filter below — it hands you an
            <InlineCode>onChange</InlineCode> ready for an input.
          </Muted>
        </HookCard>
      </div>
    </section>
  );
}
