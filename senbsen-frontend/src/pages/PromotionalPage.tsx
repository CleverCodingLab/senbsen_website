import React, { useState, useEffect } from 'react';
import HeroCarousel from '@/components/promotional/HeroCarousel';
import Ticker from '@/components/promotional/Ticker';
import PackageSection from '@/components/promotional/PackageSection';
import ValueProposition from '@/components/promotional/ValueProposition';
import AudienceSection from '@/components/promotional/AudienceSection';
import TrustSection from '@/components/promotional/TrustSection';
import FinalCta from '@/components/promotional/FinalCta';
import PromotionalFooter from '@/components/promotional/PromotionalFooter';
import LeadFormPopup from '@/components/promotional/LeadFormPopup';
import FloatingButtons from '@/components/layout/FloatingButtons';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

const POPUP_SHOWN_KEY = 'promotional_popup_shown';

const PromotionalPage: React.FC = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Auto-trigger popup after 3 seconds on first visit
  useEffect(() => {
    const hasSeenPopup = sessionStorage.getItem(POPUP_SHOWN_KEY);

    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsPopupOpen(true);
        sessionStorage.setItem(POPUP_SHOWN_KEY, 'true');
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleCtaClick = () => {
    setIsPopupOpen(true);
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Seo {...PAGE_SEO.bundlePackage} />
      {/* Hero Carousel */}
      <HeroCarousel onCtaClick={handleCtaClick} />

      {/* Ticker Banner */}
      <Ticker />

      {/* Package Section */}
      <PackageSection />

      {/* Value Proposition + Audience in Combined Gradient */}
      <div style={{ background: 'linear-gradient(to bottom, #3a1206, #992f0f)' }}>
        <ValueProposition />
        <AudienceSection />
      </div>

      {/* Trust Section */}
      <TrustSection />

      {/* Final CTA */}
      <FinalCta />

      {/* Footer */}
      <PromotionalFooter />

      {/* Lead Form Popup */}
      <LeadFormPopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />

      {/* Floating Action Buttons */}
      <FloatingButtons />
    </div>
  );
};

export default PromotionalPage;
