import { ThemeProvider } from '@dhruv-m-patel/react-components';
import SiteHeader from './SiteHeader';

/**
 * SiteHeader reads theme state, so every story wraps it in a ThemeProvider.
 * Keeping that wiring here means the test gets it for free.
 */
export default {
  title: 'components/SiteHeader',
  component: SiteHeader,
};

export const Light = () => (
  <ThemeProvider defaultTheme="light">
    <SiteHeader />
  </ThemeProvider>
);

export const Dark = () => (
  <ThemeProvider defaultTheme="dark">
    <SiteHeader />
  </ThemeProvider>
);
