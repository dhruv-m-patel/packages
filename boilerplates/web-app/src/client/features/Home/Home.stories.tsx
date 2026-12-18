import { ThemeProvider } from '@dhruv-m-patel/react-components';
import Home from './Home';

/**
 * The whole page. Sections own their individual stories; this one exists so the
 * composition itself has a test subject.
 */
export default { title: 'Home', component: Home };

export const Default = () => (
  <ThemeProvider defaultTheme="light">
    <Home />
  </ThemeProvider>
);

/** Section headings the page is expected to present, in order. */
export const SECTION_HEADINGS = [
  'Six packages, one app',
  'Components',
  'Hooks',
  'The API behind this page',
  'Questions',
];
