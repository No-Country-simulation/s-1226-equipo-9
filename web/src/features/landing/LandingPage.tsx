import './landing.css';
import { AppSection } from './components/AppSection';
import { ClosingSection } from './components/ClosingSection';
import { FaqSection } from './components/FaqSection';
import { FeaturesSection } from './components/FeaturesSection';
import { LandingFooter } from './components/LandingFooter';
import { LandingHero } from './components/LandingHero';
import { StepsSection } from './components/StepsSection';

export function LandingPage() {
  return (
    // overflow-x-clip (y no hidden) para que funcione el sticky del recorrido.
    <div className="landing overflow-x-clip bg-white text-foreground antialiased">
      <main>
        <LandingHero />
        <AppSection />
        <FeaturesSection />
        <StepsSection />
        <FaqSection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </div>
  );
}
