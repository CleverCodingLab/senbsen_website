import { useEffect, useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHomeProducts, useCategories } from '@/hooks/useWebsiteData';

const ProductSkeleton = () => (
  <>
    <div className="w-full md:w-1/2 h-52 md:h-full bg-muted overflow-hidden">
      <Skeleton className="w-full h-full" />
    </div>
    <div className="h-px md:h-auto md:w-px bg-border" />
    <div className="flex-1 p-5 flex flex-col justify-center">
      <Skeleton className="h-3 w-16 mb-2" />
      <Skeleton className="h-6 w-48 mb-3" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-3/4 mb-4" />
      <Skeleton className="h-8 w-28" />
    </div>
  </>
);
const ProductsSection = () => {
  const { data: allCategories = [] } = useCategories();
  const { data: homeProducts = [] } = useHomeProducts();
  // Derive categories from home products to respect display order (order of first occurrence)
  const categories = homeProducts.length
    ? Array.from(
      new Map(
        homeProducts.map((p) => [p.categorySlug, { id: p.categorySlug, slug: p.categorySlug, name: p.category }])
      ).values()
    )
    : allCategories.slice(0, 4);
  const [activeCategory, setActiveCategory] = useState(categories[0]?.slug || 'cnc-cutting');
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [isProductLoading, setIsProductLoading] = useState(true);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (categories.length && !categories.find((c) => c.slug === activeCategory)) {
      setActiveCategory(categories[0].slug);
    }
  }, [categories, activeCategory]);

  const filteredProducts = homeProducts.filter(
    (p) => p.categorySlug === activeCategory
  );
  const getCategoryProductCount = (categorySlug: string) =>
    homeProducts.filter((p) => p.categorySlug === categorySlug).length;

  const displayProduct = hoveredProduct
    ? homeProducts.find((p) => p.id === hoveredProduct)
    : filteredProducts[0];

  useEffect(() => {
    setIsProductLoading(true);
  }, [displayProduct?.id]);

  return (
    <section ref={ref} className="py-20 md:py-28 bg-muted/30 section-industrial">
      <div className="container mx-auto px-4 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4">
            Our Products
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Advanced Woodworking{' '}
            <span className="text-accent">Machines</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore our comprehensive range of precision machinery designed for modern furniture manufacturing.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6 items-stretch">
          {/* Categories List */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-card rounded-2xl border border-border p-2 h-[320px] flex flex-col">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.slug)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex-1 flex flex-col justify-center ${activeCategory === category.slug
                    ? 'bg-accent text-white'
                    : 'hover:bg-muted text-foreground'
                    }`}
                >
                  <span className="font-display font-semibold text-sm block mb-0.5">
                    {category.name}
                  </span>
                  {/* <span
                    className={`text-xs ${activeCategory === category.slug
                      ? 'text-primary-foreground/70'
                      : 'text-muted-foreground'
                      }`}
                  >
                    {getCategoryProductCount(category.slug)} Products
                  </span> */}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Single Featured Product */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="rounded-2xl overflow-hidden bg-card border border-border card-industrial min-h-[320px] md:h-[320px]">
              <AnimatePresence mode="wait">
                {displayProduct ? (
                  <motion.div
                    key={displayProduct.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative flex flex-col md:flex-row w-full h-full"
                  >
                    {isProductLoading && (
                      <div className="absolute inset-0 z-10 bg-card">
                        <div className="flex flex-col md:flex-row w-full h-full">
                          <ProductSkeleton />
                        </div>
                      </div>
                    )}
                    <div className="w-full md:w-1/2 h-52 md:h-full bg-muted overflow-hidden">
                      <img
                        src={displayProduct.image}
                        alt={displayProduct.name}
                        width={800}
                        height={520}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        decoding="async"
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onLoad={() => setIsProductLoading(false)}
                        onError={() => setIsProductLoading(false)}
                      />
                    </div>
                    <div className="h-px md:h-auto md:w-px bg-border" />
                    <div className="flex-1 p-5 flex flex-col justify-center">
                      <span className="text-xs text-accent font-medium mb-1 block">
                        {displayProduct.category}
                      </span>
                      <h3 className="font-display text-xl font-bold text-foreground mb-2">
                        {displayProduct.name}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                        {displayProduct.shortDescription}
                      </p>
                      <Button
                        asChild
                        size="sm"
                        className="w-fit bg-accent hover:bg-[#ff5e1f] hover:opacity-90 text-white "

                      >
                        <Link to={`/products/${displayProduct.slug}/`}>
                          View Details
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col md:flex-row w-full h-full"
                  >
                    <ProductSkeleton />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-6 text-center">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-accent text-accent hover:bg-accent hover:text-white font-semibold"
              >
                <Link to="/products/">
                  View All Products
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
