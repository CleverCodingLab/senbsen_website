import { useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { categories, products } from '@/data/mockData';

const ProductSkeleton = () => (
  <>
    <div className="w-1/2 h-full bg-muted overflow-hidden">
      <Skeleton className="w-full h-full" />
    </div>
    <div className="w-px bg-border" />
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
  const [activeCategory, setActiveCategory] = useState(categories[0].slug);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const filteredProducts = products.filter(
    (p) => p.categorySlug === activeCategory
  );

  const displayProduct = hoveredProduct
    ? products.find((p) => p.id === hoveredProduct)
    : filteredProducts[0];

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
              {categories.slice(0, 4).map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.slug)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex-1 flex flex-col justify-center ${
                    activeCategory === category.slug
                      ? 'bg-navy text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  }`}
                >
                  <span className="font-display font-semibold text-sm block mb-0.5">
                    {category.name}
                  </span>
                  <span
                    className={`text-xs ${
                      activeCategory === category.slug
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {category.productCount} Products
                  </span>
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
            <div className="rounded-2xl overflow-hidden bg-card border border-border card-industrial h-[320px] flex">
              <AnimatePresence mode="wait">
                {displayProduct ? (
                  <motion.div
                    key={displayProduct.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex w-full h-full"
                  >
                    <div className="w-1/2 h-full bg-muted overflow-hidden">
                      <img
                        src={displayProduct.image}
                        alt={displayProduct.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="w-px bg-border" />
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
                        className="w-fit bg-accent hover:bg-amber-dark text-accent-foreground"
                      >
                        <Link to={`/products/${displayProduct.slug}`}>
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
                    className="flex w-full h-full"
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
                className="border-accent text-accent hover:bg-accent hover:text-accent-foreground font-semibold"
              >
                <Link to="/products">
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
