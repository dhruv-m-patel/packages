import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * The SSR contract expected by `configureApp` in @dhruv-m-patel/web-app:
 * export a `render` that returns `{ html, head? }`. `html` is substituted into
 * the `<!--app-html-->` placeholder in index.html and `head` into
 * `<!--app-head-->`.
 *
 * The `url` argument is `req.originalUrl`. This boilerplate is a single page so
 * it ignores it; a router would pass it to a StaticRouter here.
 */
export async function render(_url: string): Promise<{
  html: string;
  head: string;
}> {
  return {
    html: renderToString(<App />),
    head: '<meta name="description" content="Single-page SSR boilerplate built on the @dhruv-m-patel packages" />',
  };
}
