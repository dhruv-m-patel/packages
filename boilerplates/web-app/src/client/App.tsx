import { ThemeProvider } from '@dhruv-m-patel/react-components';
import ApiSection from './sections/ApiSection';
import ComponentShowcase from './sections/ComponentShowcase';
import Faq from './sections/Faq';
import Hero from './sections/Hero';
import HooksShowcase from './sections/HooksShowcase';
import PackageGrid from './sections/PackageGrid';
import SiteFooter from './sections/SiteFooter';
import SiteHeader from './sections/SiteHeader';

/**
 * The single page. Each section lives in its own file under sections/ so the
 * page reads as an outline and every package integration is easy to locate.
 */
export default function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="min-h-screen bg-background text-foreground antialiased">
        <SiteHeader />
        <main>
          <Hero />
          <PackageGrid />
          <ComponentShowcase />
          <HooksShowcase />
          <ApiSection />
          <Faq />
        </main>
        <SiteFooter />
      </div>
    </ThemeProvider>
  );
}
