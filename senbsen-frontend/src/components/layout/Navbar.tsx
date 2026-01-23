import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, ArrowUpRight, Instagram, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { categories, products } from '@/data/mockData';
import { useQuoteModal } from '@/hooks/useQuoteModal';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsHovered, setIsProductsHovered] = useState(false);
  const [activeCategory, setActiveCategory] = useState(categories[0]?.slug || '');
  const [closeTimeout, setCloseTimeout] = useState<NodeJS.Timeout | null>(null);
  const location = useLocation();
  const {
    openModal
  } = useQuoteModal();
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProductsHovered(false);
    if (closeTimeout) clearTimeout(closeTimeout);
  }, [location, closeTimeout]);

  const handleMouseEnter = () => {
    if (closeTimeout) {
      clearTimeout(closeTimeout);
      setCloseTimeout(null);
    }
    setIsProductsHovered(true);
  };

  const handleMouseLeave = () => {
    const timeout = setTimeout(() => {
      setIsProductsHovered(false);
    }, 300); // 300ms delay before closing
    setCloseTimeout(timeout);
  };
  const navLinks = [{
    name: 'Home',
    path: '/'
  }, {
    name: 'Products',
    path: '/products',
    hasDropdown: true
  }, {
    name: 'Video',
    path: '/videos'
  }, {
    name: 'Contact',
    path: '/contact'
  }];
  const getProductsByCategory = (categorySlug: string) => {
    return products.filter(p => p.categorySlug === categorySlug).slice(0, 6);
  };
  const activeCategoryProducts = getProductsByCategory(activeCategory);
  const isHomePage = location.pathname === '/';
  
  return <>
      <header className={`absolute top-2 md:top-3 left-2 md:left-3 right-2 md:right-3 z-50 ${!isHomePage ? 'bg-navy/95 backdrop-blur-xl rounded-2xl border border-border/30' : ''}`}>
        <div className="flex items-center justify-between py-[20px] px-[20px]">
          {/* Left Section - Logo & Nav */}
          <div className="flex items-center gap-6 lg:gap-10">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-8 h-8 text-primary-foreground">
                  <path d="M20 5L35 15L35 25L20 35L5 25L5 15L20 5Z" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 12L28 17V23L20 28L12 23V17L20 12Z" fill="currentColor" />
                </svg>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map(link => <div key={link.name} className="relative" onMouseEnter={() => link.hasDropdown && handleMouseEnter()} onMouseLeave={() => link.hasDropdown && handleMouseLeave()}>
                  <Link to={link.path} className={`relative px-4 py-2 font-medium text-sm transition-colors text-primary-foreground/80 hover:text-primary-foreground ${location.pathname === link.path ? 'text-primary-foreground' : ''}`}>
                    {link.name}
                    {location.pathname === link.path && <motion.div layoutId="activeNav" className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary-foreground" transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 30
                }} />}
                  </Link>
                </div>)}
            </nav>
          </div>

          {/* Right Section - Social Icons & CTA */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Social Icons - Desktop Only */}
            <div className="hidden md:flex items-center gap-2">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
            </div>

            {/* CTA Button */}
            <Button onClick={openModal} className="hidden sm:flex items-center gap-2 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 text-foreground hover:bg-card font-medium px-5 h-10">
              <span>Get A Quote</span>
              <span className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5 text-background" />
              </span>
            </Button>

            {/* Mobile Menu Toggle */}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mega Menu */}
        <AnimatePresence>
          {isProductsHovered && <motion.div initial={{
          opacity: 0,
          y: -10
        }} animate={{
          opacity: 1,
          y: 0
        }} exit={{
          opacity: 0,
          y: -10
        }} transition={{
          duration: 0.2
        }} className="absolute top-full left-0 right-0 mt-3 mx-[60px] transition-all duration-300 bg-card/95 backdrop-blur-xl rounded-xl border border-border/50 shadow-2xl overflow-hidden" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
              {/* Category Tabs */}
              <div className="border-b border-border/50">
                <div className="px-4">
                  <div className="flex items-center gap-1 py-3 overflow-x-auto">
                    {categories.map(category => <button key={category.id} onMouseEnter={() => setActiveCategory(category.slug)} className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 whitespace-nowrap ${activeCategory === category.slug ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
                        {category.name}
                        <ChevronRight className="w-3 h-3" />
                      </button>)}
                  </div>
                </div>
              </div>

              {/* Products Grid */}
              <div className="p-4">
                <motion.div 
                  key={activeCategory} 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.05
                      }
                    }
                  }}
                  className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"
                >
                  {activeCategoryProducts.map(product => (
                    <motion.div
                      key={product.id}
                      variants={{
                        hidden: { opacity: 0, y: 15, scale: 0.95 },
                        visible: { 
                          opacity: 1, 
                          y: 0, 
                          scale: 1,
                          transition: {
                            type: "spring",
                            stiffness: 300,
                            damping: 24
                          }
                        }
                      }}
                    >
                      <Link to={`/products/${product.slug}`} className="group block">
                        <div className="relative bg-muted/30 rounded-lg overflow-hidden p-2 transition-all duration-300 hover:bg-primary/10 hover:ring-2 hover:ring-primary/50 hover:shadow-lg hover:shadow-primary/20">
                          <div className="aspect-[4/3] mb-2 overflow-hidden rounded-md bg-muted">
                            {product.image ? (
                              <img 
                                src={product.image} 
                                alt={product.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                              />
                            ) : null}
                            <div className={`w-full h-full animate-pulse bg-muted ${product.image ? 'hidden' : ''}`} />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-muted-foreground">{product.category}</p>
                            <h4 className="font-medium text-xs text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                              {product.name}
                            </h4>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-border/50">
                  <Link to="/products" className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background text-sm font-medium rounded-full transition-colors hover:opacity-90">
                    View All Products
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>}
        </AnimatePresence>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.2
      }} className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setIsMobileMenuOpen(false)} />
            <motion.div initial={{
          opacity: 0,
          y: -20
        }} animate={{
          opacity: 1,
          y: 0
        }} exit={{
          opacity: 0,
          y: -20
        }} className="absolute top-20 left-4 right-4 bg-card/95 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl overflow-hidden">
              <nav className="p-4 space-y-1">
                {navLinks.map(link => <Link key={link.name} to={link.path} className={`block px-4 py-3 rounded-xl font-medium transition-colors ${location.pathname === link.path ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'}`}>
                    {link.name}
                  </Link>)}
              </nav>
              
              {/* Social Icons - Mobile */}
              <div className="px-4 pb-4">
                <div className="flex items-center justify-center gap-3 py-4 border-t border-border/50">
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
                    <Facebook className="w-4 h-4" />
                  </a>
                </div>
                
                <Button onClick={() => {
              setIsMobileMenuOpen(false);
              openModal();
            }} className="w-full rounded-xl bg-foreground text-background hover:opacity-90 font-medium h-12">
                  <span>Get A Quote</span>
                  <ArrowUpRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          </motion.div>}
      </AnimatePresence>
    </>;
};
export default Navbar;