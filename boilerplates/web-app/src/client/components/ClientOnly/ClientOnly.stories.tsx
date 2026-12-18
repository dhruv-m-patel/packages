import ClientOnly from './ClientOnly';

/**
 * Stories are the single source of fixture data for a component: the catalogue
 * entry and the test both read from here, so they cannot drift apart.
 */
export default {
  title: 'components/ClientOnly',
  component: ClientOnly,
};

export const Default = () => (
  <ClientOnly>
    <span>client content</span>
  </ClientOnly>
);

export const WithFallback = () => (
  <ClientOnly fallback={<span>loading…</span>}>
    <span>client content</span>
  </ClientOnly>
);
