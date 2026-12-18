import { InlineCode, Muted, Separator } from '@dhruv-m-patel/react-components';

export default function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Muted className="text-sm">
            Boilerplate for the <InlineCode>@dhruv-m-patel/*</InlineCode>{' '}
            packages. Read <InlineCode>readme.md</InlineCode> for the request
            flow.
          </Muted>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <a className="hover:text-foreground" href="/api/docs">
              API docs
            </a>
            <Separator orientation="vertical" className="h-4" />
            <a className="hover:text-foreground" href="/health">
              Health
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
