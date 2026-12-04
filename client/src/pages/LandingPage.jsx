import { MotionConfig } from 'motion/react';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';
import ProblemSection from '../components/landing/ProblemSection';
import ProductRevealSection from '../components/landing/ProductRevealSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import ConnectedKnowledgeSection from '../components/landing/ConnectedKnowledgeSection';
import SaveAnywhereSection from '../components/landing/SaveAnywhereSection';
import FinalCtaSection from '../components/landing/FinalCtaSection';
import LandingFooter from '../components/landing/LandingFooter';
import '../styles/landing.css';

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="linqora-landing">
        <LandingNavbar />
        <main>
          <HeroSection />
          <ProblemSection />
          <ProductRevealSection />
          <HowItWorksSection />
          <ConnectedKnowledgeSection />
          <SaveAnywhereSection />
          <FinalCtaSection />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
