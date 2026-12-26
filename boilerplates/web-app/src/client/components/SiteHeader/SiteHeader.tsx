import {
  Badge,
  Button,
  ClientOnly,
  Label,
  Separator,
  Switch,
  useTheme,
} from '@dhruv-m-patel/react-components';
import { useOnline } from '@dhruv-m-patel/react-hooks';
import { BrandSwitcher } from '../BrandSwitcher';

const NAV = [
  { href: '#packages', label: 'Packages' },
  { href: '#components', label: 'Components' },
  { href: '#hooks', label: 'Hooks' },
  { href: '#api', label: 'API' },
  { href: '#faq', label: 'FAQ' },
];

function ThemeToggle() {
  // `theme` can be 'system'; `resolvedTheme` is always 'light' | 'dark'.
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="theme" className="hidden text-xs sm:inline">
        Dark
      </Label>
      <Switch
        id="theme"
        checked={isDark}
        aria-label="Toggle dark mode"
        onCheckedChange={(next) => setTheme(next ? 'dark' : 'light')}
      />
    </div>
  );
}

/** `useOnline` reads `navigator` during render, so it stays client-only. */
function OnlineBadge() {
  const online = useOnline();
  return (
    <Badge variant={online ? 'secondary' : 'destructive'} className="gap-1.5">
      <span
        aria-hidden
        className={`inline-block size-1.5 rounded-full ${
          online ? 'bg-emerald-500' : 'bg-red-500'
        }`}
      />
      {online ? 'online' : 'offline'}
    </Badge>
  );
}

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
        <a href="#top" className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden
            className="grid size-6 place-items-center rounded bg-primary text-[11px] font-bold text-primary-foreground"
          >
            dp
          </span>
          <span className="hidden sm:inline">web-app boilerplate</span>
        </a>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Button variant="ghost" size="sm" asChild>
                  <a href={item.href}>{item.label}</a>
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <ClientOnly fallback={<Badge variant="secondary">&hellip;</Badge>}>
            <OnlineBadge />
          </ClientOnly>
          <Separator orientation="vertical" className="hidden h-5 sm:block" />
          <BrandSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
