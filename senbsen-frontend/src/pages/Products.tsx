import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useProducts, useCategories } from '@/hooks/useWebsiteData';
import factoryImage from '@/assets/factory-floor.webp';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

// Skeleton component for product cards
const ProductCardSkeleton = () => (
  <div className="card-industrial rounded-xl overflow-hidden bg-card animate-pulse">
    <div className="aspect-[4/3] bg-muted"></div>
    <div className="p-4">
      <div className="h-3 bg-muted rounded w-16 mb-2"></div>
      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-muted rounded w-full mb-1"></div>
      <div className="h-3 bg-muted rounded w-2/3 mb-4"></div>
      <div className="h-4 bg-muted rounded w-20"></div>
    </div>
  </div>
);

const INITIAL_PRODUCTS_COUNT = 24;
const LOAD_MORE_COUNT = 24;
const LOAD_MORE_DELAY_MS = 450;

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [visibleProductsCount, setVisibleProductsCount] = useState(INITIAL_PRODUCTS_COUNT);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const throttleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadMoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLoadingMoreRef = useRef(false);
  const visibleCountRef = useRef(visibleProductsCount);
  const filteredLengthRef = useRef(0);

  const activeCategory = searchParams.get('category') || 'all';

  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();

  const filteredProducts = useMemo(() => {
    let result = products;

    if (activeCategory !== 'all') {
      result = result.filter((p) => p.categorySlug === activeCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(query))
      );
    }

    return result;
  }, [products, activeCategory, searchQuery]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleProductsCount),
    [filteredProducts, visibleProductsCount]
  );

  const isLoading = productsLoading;
  const hasMoreProducts = visibleProductsCount < filteredProducts.length;

  visibleCountRef.current = visibleProductsCount;
  filteredLengthRef.current = filteredProducts.length;

  const cancelPendingLoadMore = () => {
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
      loadMoreTimeoutRef.current = null;
    }
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  };

  // Reset visible count on filter/search change
  useEffect(() => {
    setVisibleProductsCount(INITIAL_PRODUCTS_COUNT);
    cancelPendingLoadMore();
  }, [activeCategory, searchQuery]);

  // Throttled infinite scroll — show loader, then append next batch
  useEffect(() => {
    const handleScroll = () => {
      if (productsLoading || isLoadingMoreRef.current) return;
      if (visibleCountRef.current >= filteredLengthRef.current) return;
      if (throttleTimeoutRef.current) return;

      throttleTimeoutRef.current = setTimeout(() => {
        throttleTimeoutRef.current = null;

        const nearBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 240;

        if (!nearBottom || isLoadingMoreRef.current) return;
        if (visibleCountRef.current >= filteredLengthRef.current) return;

        isLoadingMoreRef.current = true;
        setIsLoadingMore(true);

        loadMoreTimeoutRef.current = setTimeout(() => {
          setVisibleProductsCount((prev) =>
            Math.min(prev + LOAD_MORE_COUNT, filteredLengthRef.current)
          );
          isLoadingMoreRef.current = false;
          setIsLoadingMore(false);
          loadMoreTimeoutRef.current = null;
        }, LOAD_MORE_DELAY_MS);
      }, 200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current);
        throttleTimeoutRef.current = null;
      }
    };
  }, [productsLoading]);

  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  // Calculate real product counts for each category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach((category) => {
      counts[category.slug] = products.filter((p) => p.categorySlug === category.slug).length;
    });
    return counts;
  }, [categories, products]);

  const handleCategoryChange = (slug: string) => {
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
    setIsMobileFilterOpen(false);
  };

  return (
    <main className="min-h-screen">
      <Seo {...PAGE_SEO.products} />
      {/* Hero Section - same padding & structure as home HeroSection */}
      <section className="relative p-2 md:p-[6px]">
        <div className="relative h-[20vh] min-h-[130px] md:h-[35vh] md:min-h-[280px] w-full overflow-hidden rounded-[2rem] md:rounded-[3rem] border-2 border-border/30">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={factoryImage}
              alt="Manufacturing facility"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 hero-overlay" />
          </div>
          {/* Content */}
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-16"
            >
              <h1 className="font-display text-xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-1">
                Our Machines
              </h1>
              <p className="text-xs md:text-lg text-primary-foreground/80 max-w-2xl mx-auto px-4">
                Discover our complete range of advanced <br /> woodworking machines.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden">
            <Button
              variant="outline"
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className="w-full hover:text-white"
            >
              <Filter className="w-4 h-4 mr-2" />
              {isMobileFilterOpen ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </div>

          {/* Sidebar */}
          <aside
            className={`lg:w-64 flex-shrink-0 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'
              }`}
          >
            <div className="sticky top-16 space-y-6">
              {/* Search */}
              <div>
                <h3 className="font-display font-semibold text-foreground mb-3">
                  Search
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="font-display font-semibold text-foreground text-sm mb-2">
                  Categories
                </h3>
                <div className="space-y-1 max-h-[68vh] overflow-y-auto pr-1">
                  <button
                    onClick={() => handleCategoryChange('all')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm leading-tight transition-colors ${activeCategory === 'all'
                      ? 'bg-accent text-white font-medium'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                  >
                    All Products
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm leading-tight transition-colors ${activeCategory === category.slug
                        ? 'bg-accent text-white font-medium'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                    >
                      {category.name}
                      <span className="text-xs ml-2 opacity-70">
                        ({categoryCounts[category.slug] || 0})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                Showing{' '}
                <span className="font-medium text-foreground">
                  {visibleProducts.length}
                </span>{' '}
                of{' '}
                <span className="font-medium text-foreground">
                  {filteredProducts.length}
                </span>{' '}
                products
              </p>
            </div>

            {isLoading ? (
              <div className="grid sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <motion.div
                    key={`skeleton-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ProductCardSkeleton />
                  </motion.div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div className="grid sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {visibleProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index, 11) * 0.05 }}
                    >
                      <Link
                        to={`/products/${product.slug}/`}
                        className="group block"
                      >
                        <div className="card-industrial rounded-xl overflow-hidden bg-card">
                          <div className="aspect-[5/4] bg-muted overflow-hidden">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                          </div>
                          <div className="p-4">
                            <span className="text-xs text-accent font-medium">
                              {product.category}
                            </span>
                            <h3 className="font-display font-semibold text-foreground group-hover:text-accent transition-colors mt-1 mb-2">
                              {product.name}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                              {product.shortDescription}
                            </p>
                            <span className="inline-flex items-center text-sm font-medium text-accent group-hover:gap-2 transition-all duration-300 ease-out">
                              View Details
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300 ease-out" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {hasMoreProducts && isLoadingMore && (
                  <div
                    className="flex flex-col items-center justify-center gap-2 py-10"
                    aria-live="polite"
                    aria-busy
                  >
                    <Loader2 className="w-8 h-8 animate-spin text-accent" aria-hidden />
                    <p className="text-sm text-muted-foreground">Loading more products…</p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg mb-4">
                  No products found matching your criteria.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('');
                    handleCategoryChange('all');
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Products;

