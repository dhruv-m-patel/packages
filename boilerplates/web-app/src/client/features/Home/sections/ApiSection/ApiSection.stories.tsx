import ApiSection from './ApiSection';

export default { title: 'Home/ApiSection', component: ApiSection };

/**
 * ApiSection fetches /api/widgets on mount. The response shape lives here so
 * the story and the test share one fixture — change the API contract and both
 * move together.
 */
export const widgetsFixture = {
  widgets: [
    {
      id: 'button',
      name: 'Button',
      category: 'Actions',
      status: 'stable' as const,
      downloads: 48210,
    },
    {
      id: 'command',
      name: 'Command',
      category: 'Navigation',
      status: 'beta' as const,
      downloads: 12887,
    },
  ],
};

/** Install a fetch stub returning the fixture. Returns a restore function. */
export function stubWidgetsFetch(response: unknown = widgetsFixture) {
  const original = globalThis.fetch;
  globalThis.fetch = (() =>
    Promise.resolve({
      json: () => Promise.resolve(response),
    })) as unknown as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

export const Default = () => <ApiSection />;
