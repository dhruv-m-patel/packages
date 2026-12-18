import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { WIDGETS } from './widgets.js';
import { createApiApp } from './index.js';

/** Package root: this file lives at <root>/src/server/api/widgets.test.ts. */
const projectRoot = path.resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../../..'
);

const api = createApiApp(projectRoot);

describe('widget routes', () => {
  it('returns every widget, shaped as api/api.yaml declares', async () => {
    const res = await request(api).get('/api/widgets').expect(200);

    expect(res.body.widgets).toHaveLength(WIDGETS.length);
    for (const widget of res.body.widgets) {
      expect(widget).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        category: expect.any(String),
        status: expect.stringMatching(/^(stable|beta|deprecated)$/),
        downloads: expect.any(Number),
      });
    }
  });

  it('returns a single widget by id', async () => {
    const res = await request(api).get('/api/widgets/button').expect(200);
    expect(res.body).toMatchObject({ id: 'button', name: 'Button' });
  });

  it('404s an unknown id with the schema-checked error body', async () => {
    const res = await request(api).get('/api/widgets/nope').expect(404);
    expect(res.body).toEqual({ message: 'No widget with id nope' });
  });

  it('rejects a path the spec does not declare', async () => {
    // express-openapi-validator owns /api/*, so an undeclared route under the
    // base path is refused rather than falling through.
    await request(api).get('/api/not-a-route').expect(404);
  });

  it('leaves non-/api paths for the SSR catch-all', async () => {
    // Outside the spec's base path the validator must not interfere. The bare
    // API app has no handler for these, so Express 404s with its own HTML --
    // the point is that the validator did not claim the request.
    const res = await request(api).get('/some/page');
    expect(res.headers['content-type']).not.toMatch(/application\/json/);
  });
});
