import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { configureApp as configureApi } from '@dhruv-m-patel/express-app';
import { configureApp, runApp } from '@dhruv-m-patel/web-app';
import type { Application, Request, Response } from 'express';

const clientRoot = fileURLToPath(new URL('.', import.meta.url));
const mode =
  process.env.NODE_ENV === 'development' ? 'development' : 'production';

interface Widget {
  id: string;
  name: string;
  status: 'stable' | 'beta' | 'deprecated';
  downloads: number;
}

const WIDGETS: Widget[] = [
  { id: 'button', name: 'Button', status: 'stable', downloads: 48210 },
  { id: 'dialog', name: 'Dialog', status: 'stable', downloads: 31044 },
  { id: 'command', name: 'Command', status: 'beta', downloads: 12887 },
  { id: 'resizable', name: 'Resizable', status: 'beta', downloads: 9310 },
  { id: 'input-otp', name: 'InputOTP', status: 'stable', downloads: 7725 },
  { id: 'flex-grid', name: 'FlexGrid', status: 'deprecated', downloads: 1402 },
];

/**
 * The JSON API, built with @dhruv-m-patel/express-app.
 *
 * `apiOptions` turns on express-openapi-validator (request AND response
 * validation) plus Swagger UI at /api/docs.
 *
 * This app is mounted at the ROOT of the SSR server, not under '/api'. Mounting
 * it under '/api' would push express-app's hardcoded Swagger route to
 * /api/api/docs. Mounting at the root keeps it at /api/docs, and the validator
 * still only claims /api/* because api.yaml declares `servers: [{ url: /api }]`
 * -- anything outside that base path falls through to the SSR catch-all.
 * Routes therefore carry the /api prefix themselves.
 */
function createApiApp(): Application {
  return configureApi({
    appName: 'web-app-boilerplate-api',
    apiOptions: {
      apiSpec: path.join(clientRoot, 'api', 'api.yaml'),
      specType: 'openapi',
      validateResponses: true,
    },
    setup: (api) => {
      api.get('/api/widgets', (_req: Request, res: Response) => {
        res.json({ widgets: WIDGETS });
      });

      api.get('/api/widgets/:id', (req: Request, res: Response) => {
        const widget = WIDGETS.find((w) => w.id === req.params.id);
        if (!widget) {
          res
            .status(404)
            .json({ message: `No widget with id ${req.params.id}` });
          return;
        }
        res.json(widget);
      });
    },
  });
}

/**
 * The SSR server, built with @dhruv-m-patel/web-app.
 *
 * `configureApp` already wires cors, compression, cookie-parser, body parsers,
 * morgan, request tracing, /health and the terminal error handler. The `setup`
 * hook runs BEFORE the SSR catch-all is installed, which is why mounting the
 * API here works: /api/* matches first, everything else falls through to the
 * React page.
 */
const app = configureApp({
  appName: 'web-app-boilerplate',
  mode,
  clientRoot,
  serverEntry: 'src/entry-server.tsx',
  templateHtml: 'index.html',
  sessionSecret: process.env.SESSION_SECRET,
  setup: (ssrApp) => {
    // Mounted at the root on purpose -- see createApiApp above.
    ssrApp.use(createApiApp());
  },
});

const port = Number(process.env.PORT ?? 3000);

runApp(app, {
  appName: 'web-app-boilerplate',
  port,
  callback: () => {
    const base = `http://localhost:${port}`;
    console.log(`  mode:    ${mode}`);
    console.log(`  page:    ${base}/`);
    console.log(`  api:     ${base}/api/widgets`);
    console.log(`  docs:    ${base}/api/docs`);
    console.log(`  health:  ${base}/health`);
  },
});
