import { Suspense, lazy } from 'react';
import HeroSection from '@/components/home/HeroSection';
import AboutSection from '@/components/home/AboutSection';
import ProductsSection from '@/components/home/ProductsSection';
import FAQSection from '@/components/home/FAQSection';

const Index = () => {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <ProductsSection />
      <FAQSection />
    </main>
  );
};

export default Index;
