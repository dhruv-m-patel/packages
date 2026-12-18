import { ThemeProvider } from '@dhruv-m-patel/react-components';
import Home from './features/Home';

/**
 * The single page. Each section lives in its own file under sections/ so the
 * page reads as an outline and every package integration is easy to locate.
 */
export default function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <Home />
    </ThemeProvider>
  );
}
