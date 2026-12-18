import ApiSection from './sections/ApiSection';
import ComponentShowcase from './sections/ComponentShowcase';
import Faq from './sections/Faq';
import Hero from './sections/Hero';
import HooksShowcase from './sections/HooksShowcase';
import PackageGrid from './sections/PackageGrid';
import SiteFooter from '../../components/SiteFooter';
import SiteHeader from '../../components/SiteHeader';

export default function Home() {
  return (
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
  );
}
