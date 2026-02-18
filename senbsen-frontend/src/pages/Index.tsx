import { Suspense, lazy } from 'react';
import HeroSection from '@/components/home/HeroSection';
import AboutSection from '@/components/home/AboutSection';
import ProductsSection from '@/components/home/ProductsSection';
import TeamSection from '@/components/home/TeamSection';
import FAQSection from '@/components/home/FAQSection';

const Index = () => {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <ProductsSection />
      <TeamSection />
      <FAQSection />
    </main>
  );
};

export default Index;
