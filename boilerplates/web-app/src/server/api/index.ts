import path from 'node:path';
import { configureApp } from '@dhruv-m-patel/express-app';
import type { Application } from 'express';
import { registerWidgetRoutes } from './widgets.js';

/**
 * The JSON API, built with @dhruv-m-patel/express-app.
 *
 * `apiOptions` turns on express-openapi-validator (request AND response
 * validation) plus Swagger UI at /api/docs.
 *
 * This app is mounted at the ROOT of the SSR server, not under '/api'.
 * express-app hardcodes its Swagger route at /api/docs, so mounting under
 * '/api' would push it to /api/api/docs. Mounting at the root keeps the URL
 * correct, and the validator still only claims /api/* because api/api.yaml
 * declares `servers: [{ url: /api }]` -- anything outside that base path falls
 * through to the SSR catch-all. Route paths therefore include /api themselves.
 */
export function createApiApp(projectRoot: string): Application {
  return configureApp({
    appName: 'web-app-boilerplate-api',
    apiOptions: {
      apiSpec: path.join(projectRoot, 'api', 'api.yaml'),
      specType: 'openapi',
      validateResponses: true,
    },
    setup: registerWidgetRoutes,
  });
}
