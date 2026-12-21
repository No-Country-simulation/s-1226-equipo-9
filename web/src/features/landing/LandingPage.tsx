import './landing.css';
import { LandingHeader } from './components/LandingHeader';
import { LandingHero } from './components/LandingHero';
import { CareMarquee } from './components/CareMarquee';
import { BenefitsSection } from './components/BenefitsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ProductPreviewSection } from './components/ProductPreviewSection';
import { StoriesSection } from './components/StoriesSection';
import { LandingFooter } from './components/LandingFooter';

export function LandingPage() {
  return (
    <main className="landing antialiased overflow-hidden bg-background text-foreground">
      <LandingHeader />
      <LandingHero />
      <CareMarquee />
      <BenefitsSection />
      <HowItWorksSection />
      <ProductPreviewSection />
      <StoriesSection />
      <LandingFooter />
    </main>
  );
}
