import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * The SSR contract expected by `configureApp` in @dhruv-m-patel/web-app:
 * export a `render` returning `{ html, head? }`. `html` replaces the
 * `<!--app-html-->` placeholder in index.html, `head` replaces `<!--app-head-->`.
 *
 * `url` is `req.originalUrl`. This boilerplate is a single page so it ignores
 * it; a router would hand it to a StaticRouter here.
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
