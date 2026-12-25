import type { Application } from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const clusterMock = vi.hoisted(() => ({
  isPrimary: false,
  fork: vi.fn(),
  on: vi.fn(),
}));
const cpusMock = vi.hoisted(() => vi.fn(() => [{}, {}, {}]));

vi.mock('node:cluster', () => ({ default: clusterMock }));
vi.mock('node:os', () => ({ default: { cpus: cpusMock } }));

const { runApp } = await import('../src/runApp.js');

/** Minimal stand-in: runApp only ever touches `locals` and `listen`. */
function fakeApp(ready?: Promise<unknown>) {
  const listen = vi.fn((_port: number, cb?: () => void) => {
    cb?.();
    return { close: vi.fn() };
  });
  return {
    app: { locals: ready ? { ready } : {}, listen } as unknown as Application,
    listen,
  };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  clusterMock.isPrimary = false;
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  clusterMock.fork.mockClear();
  clusterMock.on.mockClear();
});

describe('runApp', () => {
  it('listens on port 3000 by default', async () => {
    const { app, listen } = fakeApp();
    runApp(app);
    await flush();
    expect(listen).toHaveBeenCalledWith(3000, expect.any(Function));
  });

  it('listens on the configured port', async () => {
    const { app, listen } = fakeApp();
    runApp(app, { port: 8080 });
    await flush();
    expect(listen).toHaveBeenCalledWith(8080, expect.any(Function));
  });

  it('invokes the callback once the socket is bound', async () => {
    const callback = vi.fn();
    const { app } = fakeApp();
    runApp(app, { callback });
    await flush();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('runs setup before listening', async () => {
    const order: string[] = [];
    const listen = vi.fn((_port: number, cb?: () => void) => {
      order.push('listen');
      cb?.();
      return { close: vi.fn() };
    });
    const app = { locals: {}, listen } as unknown as Application;
    runApp(app, {
      setup: () => {
        order.push('setup');
      },
    });
    await flush();
    expect(order).toEqual(['setup', 'listen']);
  });

  it('awaits app.locals.ready before listening', async () => {
    let resolveReady = () => {};
    const ready = new Promise<void>((resolve) => {
      resolveReady = resolve;
    });
    const { app, listen } = fakeApp(ready);
    runApp(app);
    await flush();
    expect(listen).not.toHaveBeenCalled();

    resolveReady();
    await flush();
    expect(listen).toHaveBeenCalledTimes(1);
  });

  it('forks one worker per CPU on the primary and does not listen', () => {
    clusterMock.isPrimary = true;
    const { app, listen } = fakeApp();
    runApp(app, { useClusteredStart: true });
    expect(clusterMock.fork).toHaveBeenCalledTimes(3);
    expect(listen).not.toHaveBeenCalled();
  });

  it('respawns a worker that exits', () => {
    clusterMock.isPrimary = true;
    const { app } = fakeApp();
    runApp(app, { useClusteredStart: true });
    const onExit = clusterMock.on.mock.calls.find(
      ([event]) => event === 'exit'
    );
    expect(onExit).toBeDefined();
    clusterMock.fork.mockClear();
    onExit?.[1]({ process: { pid: 42 } });
    expect(clusterMock.fork).toHaveBeenCalledTimes(1);
  });

  it('listens in a worker process even with clustering on', async () => {
    clusterMock.isPrimary = false;
    const { app, listen } = fakeApp();
    runApp(app, { useClusteredStart: true });
    await flush();
    expect(listen).toHaveBeenCalledTimes(1);
    expect(clusterMock.fork).not.toHaveBeenCalled();
  });

  it('exits when startup throws', async () => {
    const exit = vi
      .spyOn(process, 'exit')
      .mockImplementation(() => undefined as never);
    const { app } = fakeApp();
    runApp(app, {
      setup: () => {
        throw new Error('port in use');
      },
    });
    await flush();
    expect(exit).toHaveBeenCalledWith(1);
  });
});
