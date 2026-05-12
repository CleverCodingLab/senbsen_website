import HeroSection from '@/components/home/HeroSection';
import AboutSection from '@/components/home/AboutSection';
import ProductsSection from '@/components/home/ProductsSection';
import TeamSection from '@/components/home/TeamSection';
import FAQSection from '@/components/home/FAQSection';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

const Index = () => {
  return (
    <main>
      <Seo {...PAGE_SEO.home} />
      <HeroSection />
      <AboutSection />
      <ProductsSection />
      <TeamSection />
      <FAQSection />
    </main>
  );
};

export default Index;
