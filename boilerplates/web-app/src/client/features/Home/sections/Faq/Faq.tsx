import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  H2,
  InlineCode,
  Muted,
} from '@dhruv-m-patel/react-components';

const FAQ = [
  {
    q: 'Where does code go?',
    a: (
      <>
        <InlineCode>src/client</InlineCode> is the browser half: the HTML shell,
        both Vite entries, and the page sections.{' '}
        <InlineCode>src/server</InlineCode> is the Node half, with the JSON API
        isolated under <InlineCode>src/server/api</InlineCode>. The OpenAPI
        contract sits in <InlineCode>api/api.yaml</InlineCode> so it can be
        published or linted on its own.
      </>
    ),
  },
  {
    q: 'Why is the API mounted at the root instead of /api?',
    a: (
      <>
        express-app hardcodes Swagger at <InlineCode>/api/docs</InlineCode>.
        Mounting its app under <InlineCode>/api</InlineCode> would push that to{' '}
        <InlineCode>/api/api/docs</InlineCode>. Mounting at the root keeps the
        URL right, and the validator still only claims{' '}
        <InlineCode>/api/*</InlineCode> because the spec declares{' '}
        <InlineCode>
          servers: [{'{'} url: /api {'}'}]
        </InlineCode>
        .
      </>
    ),
  },
  {
    q: 'Which hooks cannot be server-rendered?',
    a: (
      <>
        <InlineCode>useEventListener</InlineCode> defaults its target to{' '}
        <InlineCode>window</InlineCode>, which is undefined in Node, so it
        throws during render. <InlineCode>useOnline</InlineCode> does not throw
        on Node 22 — <InlineCode>navigator.onLine</InlineCode> is simply{' '}
        <InlineCode>undefined</InlineCode> — but it renders the offline branch
        and then flips, which is a hydration mismatch. Both sit behind{' '}
        <InlineCode>ClientOnly</InlineCode> from{' '}
        <InlineCode>@dhruv-m-patel/react-components</InlineCode>.
      </>
    ),
  },
  {
    q: 'Why does Tailwind need a @source line?',
    a: (
      <>
        Tailwind v4 generates utilities only for class names it can see.
        react-components is consumed pre-built, so its classes live in{' '}
        <InlineCode>dist/</InlineCode> and must be scanned explicitly. Without
        that line components render structurally but lose most styling.
      </>
    ),
  },
  {
    q: 'How do I take this to a real project?',
    a: (
      <>
        Copy the folder, replace the <InlineCode>workspace:^</InlineCode>{' '}
        versions with published ones, and run{' '}
        <InlineCode>yarn install</InlineCode>. Add routing by passing{' '}
        <InlineCode>url</InlineCode> from <InlineCode>render()</InlineCode> into
        a StaticRouter in <InlineCode>entry-server.tsx</InlineCode>.
      </>
    ),
  },
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-20">
      <H2>Questions</H2>
      <Muted className="mt-3 block">
        The decisions in this template that are not obvious from the code.
      </Muted>
      <Accordion type="single" collapsible className="mt-8">
        {FAQ.map((item, i) => (
          <AccordionItem key={item.q} value={`item-${i}`}>
            <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
