import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useBlogPosts } from '@/hooks/useWebsiteData';
import { Skeleton } from '@/components/ui/skeleton';
import heroImage from '@/assets/blog.webp';
import { useState } from 'react';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

const Blog = () => {
  const { data: posts = [], isLoading } = useBlogPosts();
  const featured = posts.find((post) => post.isFeatured) ?? posts[0];
  const companyNews = posts.filter((post) => post.section === 'company');
  const productDetails = posts.filter((post) => post.section === 'product');
  const [featuredLoaded, setFeaturedLoaded] = useState(false);
  const [cardLoaded, setCardLoaded] = useState<Record<string, boolean>>({});
  const markLoaded = (slug: string) =>
    setCardLoaded((prev) => ({ ...prev, [slug]: true }));

  return (
    <main className="min-h-screen">
      <Seo {...PAGE_SEO.blog} />
      {/* Hero Section - mirrors Contact hero styling */}
      <section className="relative p-2 md:p-[6px]">
        <div className="relative h-[20vh] min-h-[130px] md:h-[35vh] md:min-h-[280px] w-full overflow-hidden rounded-[2rem] md:rounded-[3rem] border-2 border-border/30">
          <div className="absolute inset-0">
            <img src={heroImage} alt="Senbsen Blog" className="w-full h-full object-cover" />
            <div className="absolute inset-0 hero-overlay" />
          </div>
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-16"
            >
              <h1 className="font-display text-2xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-1">
                Blog
              </h1>
              <p className="text-xs md:text-xl text-primary-foreground/80 max-w-2xl mx-auto px-4">
                Company updates, product insights, and the latest from the Senbsen team.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Company News */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-stretch mb-10">
              <Skeleton className="min-h-[260px] rounded-2xl" />
              <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-3 pt-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            </div>
          ) : featured ? (
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-stretch mb-10">
              <Link to={`/blog/${featured.slug}/`} className="group rounded-2xl overflow-hidden border border-border bg-card">
                <div className="h-full relative">
                  {!featuredLoaded && <Skeleton className="absolute inset-0 h-full w-full" />}
                    <img
                      src={featured.image || heroImage}
                      alt={featured.title}
                    className="w-full h-full object-cover min-h-[260px]"
                    onLoad={() => setFeaturedLoaded(true)}
                  />
                </div>
              </Link>
              <div className="flex flex-col justify-center bg-card border border-border rounded-2xl p-6 md:p-8">
                <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-4">
                  Featured • {featured.category}
                </div>
                <Link to={`/blog/${featured.slug}/`} className="font-display text-2xl md:text-4xl font-semibold text-foreground hover:text-accent transition-colors">
                  {featured.title}
                </Link>
                <p className="text-muted-foreground text-sm md:text-base mt-4">
                  {featured.excerpt}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-6">
                  <span className="font-semibold text-foreground">{featured.author}</span>
                  <span>•</span>
                  <span>{featured.date}</span>
                  <span>•</span>
                  <span>{featured.readTime}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-6 md:p-8 text-center text-muted-foreground mb-10">
              No data available
            </div>
          )}

          <div className="max-w-[85%] sm:max-w-5xl lg:max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                  Company News
                </h2>
                <p className="text-muted-foreground text-sm md:text-base mt-1">
                  What is new across our teams, partners, and service network.
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading
                ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={`company-skel-${index}`} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                    <Skeleton className="h-52 w-full" />
                    <div className="p-5 space-y-3">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <div className="flex gap-3 pt-1">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </div>
                ))
                : companyNews.length
                  ? companyNews.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <Link to={`/blog/${item.slug}/`} className="block h-full">
                    <div className="relative h-52 overflow-hidden">
                      {!cardLoaded[item.slug] && <Skeleton className="absolute inset-0 h-full w-full" />}
                        <img
                          src={item.image || heroImage}
                          alt={item.title}
                        className="w-full h-full object-cover"
                        onLoad={() => markLoaded(item.slug)}
                      />
                      <div className="absolute top-3 left-3 text-[11px] uppercase tracking-[0.2em] text-white/80 bg-black/40 px-3 py-1 rounded-full">
                        {item.category}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-semibold text-foreground line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mt-2 line-clamp-3">
                        {item.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-4">
                        <span className="font-semibold text-foreground">{item.author}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                        <span>•</span>
                        <span>{item.readTime}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
                  : (
                    <div className="col-span-full rounded-2xl border border-border bg-card p-6 text-center text-muted-foreground">
                      No data available
                    </div>
                  )}
            </div>
          </div>
        </div>
      </section>

      {/* Product Details */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-[85%] sm:max-w-5xl lg:max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                  Product Details
                </h2>
                <p className="text-muted-foreground text-sm md:text-base mt-1">
                  Highlights of new machines, upgrades, and performance features.
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading
                ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={`product-skel-${index}`} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                    <Skeleton className="h-52 w-full" />
                    <div className="p-5 space-y-3">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <div className="flex gap-3 pt-1">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </div>
                ))
                : productDetails.length
                  ? productDetails.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <Link to={`/blog/${item.slug}/`} className="block h-full">
                    <div className="relative h-52 overflow-hidden">
                      {!cardLoaded[item.slug] && <Skeleton className="absolute inset-0 h-full w-full" />}
                        <img
                          src={item.image || heroImage}
                          alt={item.title}
                        className="w-full h-full object-cover"
                        onLoad={() => markLoaded(item.slug)}
                      />
                      <div className="absolute top-3 left-3 text-[11px] uppercase tracking-[0.2em] text-white/80 bg-black/40 px-3 py-1 rounded-full">
                        {item.category}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-semibold text-foreground line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mt-2 line-clamp-3">
                        {item.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-4">
                        <span className="font-semibold text-foreground">{item.author}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                        <span>•</span>
                        <span>{item.readTime}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
                  : (
                    <div className="col-span-full rounded-2xl border border-border bg-card p-6 text-center text-muted-foreground">
                      No data available
                    </div>
                  )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Blog;
