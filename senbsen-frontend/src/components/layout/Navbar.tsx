import { type MouseEvent, type PointerEvent, useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, ArrowUpRight, Instagram, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts, useCategories, useSettings } from '@/hooks/useWebsiteData';
import { useQuoteModal } from '@/hooks/useQuoteModal';
import logoImage from '@/assets/Logo Senbsen.png';

const Navbar = () => {
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useProducts();
  const { data: settings } = useSettings();
  const socialLinks = settings?.socialLinks ?? { instagram: '#', x: '#', facebook: '#' };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsHovered, setIsProductsHovered] = useState(false);
  const [activeCategory, setActiveCategory] = useState(categories[0]?.slug || '');
  const [loadedProductImages, setLoadedProductImages] = useState<Record<string, boolean>>({});
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const categoryTabsRef = useRef<HTMLDivElement>(null);
  const isDraggingTabsRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);

  // Hide navbar on promotional + thank-you pages
  const isHidden = location.pathname.startsWith('/bundle-package') || location.pathname.startsWith('/thank-you');
  const {
    openModal
  } = useQuoteModal();

  const isPathActive = (linkPath: string) => {
    const current = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
    const target = linkPath.endsWith('/') ? linkPath : `${linkPath}/`;
    return current === target;
  };
  useEffect(() => {
    if (categories.length && !activeCategory) {
      setActiveCategory(categories[0].slug);
    }
  }, [categories, activeCategory]);

  const isDesktop = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const startCloseTimeout = (delay = 300) => {
    clearCloseTimeout();
    closeTimeoutRef.current = setTimeout(() => {
      setIsProductsHovered(false);
    }, delay);
  };

  // Reset menu on route navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProductsHovered(false);
    clearCloseTimeout();
  }, [location.pathname]);

  // Handle window resize & cleanup
  useEffect(() => {
    const handleResize = () => {
      if (!isDesktop()) {
        setIsProductsHovered(false);
        clearCloseTimeout();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearCloseTimeout();
    };
  }, []);

  // Mega menu shows when Products is hovered (desktop only)
  const shouldShowMegaMenu = isProductsHovered;

  // Handlers for desktop hover
  const handleProductsMouseEnter = () => {
    if (!isDesktop()) return;
    clearCloseTimeout();
    setIsProductsHovered(true);
  };
  const handleProductsMouseLeave = () => {
    if (!isDesktop()) {
      setIsProductsHovered(false);
      return;
    }
    startCloseTimeout(300);
  };
  const handleOtherNavMouseEnter = () => {
    clearCloseTimeout();
    setIsProductsHovered(false);
  };
  const handleMenuMouseEnter = () => {
    if (!isDesktop() || !isProductsHovered) return;
    clearCloseTimeout();
  };
  const handleMenuMouseLeave = () => {
    if (!isDesktop()) {
      setIsProductsHovered(false);
      return;
    }
    startCloseTimeout(300);
  };
  const navLinks = [{
    name: 'Home',
    path: '/'
  }, {
    name: 'Products',
    path: '/products/',
    hasDropdown: true
  },
  // {
  //   name: 'Video',
  //   path: '/videos/'
  // }, 
  {
    name: 'Blog',
    path: '/blog/'
  }, {
    name: 'Contact',
    path: '/contact/'
  }];
  const getProductsByCategory = (categorySlug: string) => {
    return products.filter(p => p.categorySlug === categorySlug).slice(0, 6);
  };
  const activeCategoryProducts = getProductsByCategory(activeCategory);
  const handleProductImageLoad = (productId: string) => {
    setLoadedProductImages((prev) => ({ ...prev, [productId]: true }));
  };
  const handleCategoryTabsPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!categoryTabsRef.current) return;
    isDraggingTabsRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartScrollLeftRef.current = categoryTabsRef.current.scrollLeft;
    categoryTabsRef.current.setPointerCapture(e.pointerId);
  };
  const handleCategoryTabsPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTabsRef.current || !categoryTabsRef.current) return;
    const deltaX = e.clientX - dragStartXRef.current;
    categoryTabsRef.current.scrollLeft = dragStartScrollLeftRef.current - deltaX;
  };
  const handleCategoryTabsPointerUp = () => {
    isDraggingTabsRef.current = false;
  };
  const handleCategoryHover = (slug: string, e: MouseEvent<HTMLButtonElement>) => {
    setActiveCategory(slug);
    e.currentTarget.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  };

  // Don't render navbar on promotional page
  if (isHidden) return null;

  return <>
    <header className="absolute top-2 md:top-3 left-2 md:left-3 right-2 md:right-3 z-50">
      <div className="flex items-center justify-between py-[20px] px-[20px]">
        {/* Left Section - Logo & Nav */}
        <div className="flex items-center gap-4 lg:gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logoImage}
              alt="Senbsen"
              width={413}
              height={66}
              decoding="async"
              className="h-5 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <div key={link.name} className="relative group">
                <Link
                  to={link.path}
                  onMouseEnter={link.hasDropdown ? handleProductsMouseEnter : handleOtherNavMouseEnter}
                  onMouseLeave={link.hasDropdown ? handleProductsMouseLeave : undefined}
                  className={`relative px-4 py-2 font-medium text-sm transition-all duration-200 text-primary-foreground/80 hover:text-primary-foreground ${isPathActive(link.path) ? 'text-primary-foreground' : ''} ${link.hasDropdown && isProductsHovered ? 'text-primary-foreground' : ''}`}
                >
                  {link.name}
                  {isPathActive(link.path) && <motion.div layoutId="activeNav" className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary-foreground" transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30
                  }} />}
                  {/* Professional hover indicator */}
                  {link.hasDropdown && isProductsHovered && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary-foreground rounded-full"
                      transition={{ duration: 0.15 }}
                    />
                  )}
                </Link>
              </div>
            ))}
          </nav>
        </div>

        {/* Right Section - Social Icons & CTA */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Social Icons - Desktop Only */}
          <div className="hidden md:flex items-center gap-2">
            <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href={socialLinks.x} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
          </div>

          {/* CTA Button */}
          <Button onClick={openModal} className="hidden sm:flex items-center gap-2 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 text-foreground hover:bg-card font-medium px-5 h-10">
            <span>Get A Quote</span>
            <span className="w-6 h-6 rounded-full bg-foreground-orange flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5 text-background" />
            </span>
          </Button>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 flex items-center justify-center text-foreground hover:bg-card transition-colors">
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Invisible hover bridge - only active when menu is open to seamlessly connect nav link to menu cards */}
      {shouldShowMegaMenu && (
        <div
          className="hidden lg:block absolute top-[55px] left-0 right-0 h-8 z-[59]"
          onMouseEnter={clearCloseTimeout}
          onMouseLeave={handleProductsMouseLeave}
        />
      )}

      {/* Mega Menu Container - Desktop only, pointer events disabled when closed */}
      <div
        className={`hidden lg:block absolute top-full left-0 right-0 z-[60] pt-2 pb-2 ${
          shouldShowMegaMenu ? "pointer-events-auto" : "pointer-events-none"
        }`}
        onMouseEnter={handleMenuMouseEnter}
        onMouseLeave={handleMenuMouseLeave}
      >
        <AnimatePresence>
          {shouldShowMegaMenu && (
            <>
              <motion.div ref={megaMenuRef} initial={{
                opacity: 0,
                y: -15,
                scale: 0.98
              }} animate={{
                opacity: 1,
                y: 0,
                scale: 1
              }} exit={{
                opacity: 0,
                y: -15,
                scale: 0.98
              }} transition={{
                duration: 0.25,
                ease: [0.16, 1, 0.3, 1] // Custom easing for professional feel
              }} className="relative mx-[60px] bg-background rounded-3xl border border-border/60 shadow-2xl overflow-hidden ring-1 ring-black/5">
                {/* Category Tabs */}
                <motion.div className="border-b border-border/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                  <div className="px-4">
                    <motion.div
                      ref={categoryTabsRef}
                      onPointerDown={handleCategoryTabsPointerDown}
                      onPointerMove={handleCategoryTabsPointerMove}
                      onPointerUp={handleCategoryTabsPointerUp}
                      onPointerLeave={handleCategoryTabsPointerUp}
                      className="flex items-center gap-1 py-3 overflow-x-auto hide-scrollbar cursor-grab active:cursor-grabbing select-none"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15, duration: 0.2 }}
                    >
                      {categories.map((category, index) => (
                        <motion.button
                          key={category.id}
                          onMouseEnter={(e) => handleCategoryHover(category.slug, e)}
                          className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-300 whitespace-nowrap ${activeCategory === category.slug ? 'bg-[#f06a32] text-white shadow-sm' : 'text-gray-700'}`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 + index * 0.05, duration: 0.2 }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {category.name}
                          <ChevronRight className="w-3 h-3" />
                        </motion.button>
                      ))}
                    </motion.div>
                  </div>
                </motion.div>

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
                    {activeCategoryProducts.length > 0 ? (
                      activeCategoryProducts.map(product => (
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
                          <Link to={`/products/${product.slug}/`} className="group block" onClick={() => setIsProductsHovered(false)}>
                            <div className="relative bg-[#f06a32] rounded-2xl overflow-hidden p-2 transition-all duration-300 group-hover:bg-[#ff7b4a] group-hover:ring-2 group-hover:ring-accent/50 group-hover:shadow-lg group-hover:shadow-accent/20">
                              <div className="relative aspect-[4/3] mb-2 overflow-hidden rounded-xl bg-black/20">
                                {product.image ? (
                                  <>
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-110 ${loadedProductImages[product.id] ? 'opacity-100' : 'opacity-0'}`}
                                      loading="lazy"
                                      onLoad={() => handleProductImageLoad(product.id)}
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                    {!loadedProductImages[product.id] && (
                                      <Skeleton className="absolute inset-0 w-full h-full bg-black/25" />
                                    )}
                                  </>
                                ) : (
                                  <Skeleton className="w-full h-full bg-black/25" />
                                )}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[10px] text-white/70 font-medium">{product.category}</p>
                                <h4 className="font-semibold text-xs text-white line-clamp-1 group-hover:text-white transition-colors cursor-pointer">
                                  {product.name}
                                </h4>
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      ))
                    ) : (
                      Array.from({ length: 6 }).map((_, index) => (
                        <div key={`skeleton-${index}`} className="bg-[#f06a32] rounded-2xl p-2">
                          <Skeleton className="aspect-[4/3] w-full rounded-xl mb-2 bg-black/25" />
                          <Skeleton className="h-3 w-2/3 mb-1 bg-black/25" />
                          <Skeleton className="h-3 w-3/4 bg-black/25" />
                        </div>
                      ))
                    )}
                  </motion.div>

                  {/* Bottom Actions */}
                  <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-border/50">
                    <Link to="/products/" className="inline-flex items-center gap-2 px-4 py-2 bg-[#f06a32] text-white text-sm font-medium rounded-full transition-colors hover:bg-[#ff7b4a] hover:opacity-90" onClick={() => setIsProductsHovered(false)}>
                      View All Products
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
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
            {navLinks.map(link => <Link key={link.name} to={link.path} className={`block px-4 py-3 rounded-xl font-medium transition-colors ${isPathActive(link.path) ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'}`}>
              {link.name}
            </Link>)}
          </nav>

          {/* Social Icons - Mobile */}
          <div className="px-4 pb-4">
            {/* <div className="flex items-center justify-center gap-3 py-4 border-t border-border/50">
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
            </div> */}

            <Button onClick={() => {
              setIsMobileMenuOpen(false);
              openModal();
            }} className="w-full rounded-xl bg-foreground-orange text-background hover:bg-foreground-orange/90 active:bg-foreground-orange/80 font-medium h-12">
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
