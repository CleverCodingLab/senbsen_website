import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, User } from 'lucide-react';
import { useBlogPostBySlug, useBlogPosts } from '@/hooks/useWebsiteData';
import defaultDetailImage from '@/assets/blogdetailspage.webp';
import { Seo } from '@/components/seo/Seo';
import { buildBlogPostSeo, NOINDEX_SEO } from '@/config/pageSeo';
import {
  getDefaultOgImageUrl,
  getSiteUrl,
  resolveAbsoluteMediaUrl,
  SITE_DEFAULT_META_DESCRIPTION,
  SITE_OG_BRAND_NAME,
} from '@/config/seo';

const BlogDetail = () => {
  const { slug } = useParams();
  const { data: posts = [] } = useBlogPosts();
  const { data: post, isLoading } = useBlogPostBySlug(slug);
  const related = posts
    .filter((item) => item.section === post?.section && item.slug !== post?.slug)
    .slice(0, 3);
  const renderParagraph = (paragraph: string, keyPrefix: string) => {
    const normalized = paragraph.replace(/\\n/g, '\n');
    const lines = normalized.split('\n');
    return lines.map((line, lineIndex) => {
      if (line === '') {
        return (
          <span key={`${keyPrefix}-line-${lineIndex}`}>
            <br />
            <br />
          </span>
        );
      }
      return (
        <span key={`${keyPrefix}-line-${lineIndex}`}>
          {line}
          {lineIndex < lines.length - 1 ? <br /> : null}
        </span>
      );
    });
  };
  const isRichText = (value?: string | null) => !!value && /<\/?[a-z][\s\S]*>/i.test(value);
  const richContentClass =
    'text-base md:text-lg leading-relaxed text-foreground/90 text-left [&_p]:mb-6 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_u]:underline [&_em]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-6 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_ol]:space-y-1 [&_li]:list-item [&_li>p]:my-0 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:font-medium hover:[&_a]:text-accent/80 [&_a]:cursor-pointer [&_a]:transition-colors';
  const renderBlock = (block: string, key: string) => {
    if (isRichText(block)) {
      return (
        <div
          key={key}
          className={richContentClass}
          dangerouslySetInnerHTML={{ __html: block }}
        />
      );
    }
    return (
      <p key={key} className="text-base md:text-lg leading-relaxed text-foreground/90">
        {renderParagraph(block, key)}
      </p>
    );
  };

  if (!post && isLoading) {
    return (
      <main className="min-h-screen bg-[#fbf8f4] text-foreground">
        <Seo {...NOINDEX_SEO.blogLoading} />
        <section className="py-20">
          <div className="container mx-auto px-4 text-center text-muted-foreground">
            Loading...
          </div>
        </section>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="min-h-screen">
        <Seo {...NOINDEX_SEO.blogNotFound} />
        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Article Not Found
            </h1>
            <p className="text-muted-foreground mb-6">
              The post you are looking for does not exist.
            </p>
            <Link to="/blog/" className="text-accent font-semibold hover:underline">
              Back to Blog
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const siteUrl = getSiteUrl();
  const articleUrl = siteUrl ? `${siteUrl}/blog/${post.slug}/` : `/blog/${post.slug}/`;
  const heroImageUrl =
    resolveAbsoluteMediaUrl(post.image || defaultDetailImage) ?? getDefaultOgImageUrl();
  const publishedIso = (() => {
    const t = Date.parse(post.date);
    return Number.isFinite(t) ? new Date(t).toISOString() : undefined;
  })();

  const blogPostingLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || SITE_DEFAULT_META_DESCRIPTION,
    image: [heroImageUrl],
    datePublished: publishedIso,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_OG_BRAND_NAME,
      logo: {
        '@type': 'ImageObject',
        url: getDefaultOgImageUrl(),
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  return (
    <main className="min-h-screen bg-[#fbf8f4] text-foreground">
      <Seo
        {...buildBlogPostSeo(post)}
        ogType="article"
        image={post.image || defaultDetailImage}
        author={post.author}
        structuredData={[blogPostingLd]}
      />
      <section className="relative">
        <div className="relative h-[42vh] min-h-[260px] md:h-[55vh] w-full overflow-hidden">
          <img src={post.image || defaultDetailImage} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-black/5 to-[#fbf8f4]" />
        </div>
      </section>

      <section className="-mt-24 md:-mt-36 pb-8 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center relative z-10"
          >
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground bg-white/80 border border-border/60 inline-flex px-3 py-1 rounded-full">
              {post.category}
            </div>
            <h1 className="font-display text-2xl md:text-5xl font-semibold text-foreground mt-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap justify-center items-center gap-4 text-sm text-muted-foreground mt-4">
              <span className="inline-flex items-center gap-2">
                <User className="w-4 h-4" />
                {post.author}
              </span>
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {post.date}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.readTime}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-12 md:pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto border-t border-border/70 pt-8" />
          {post.image ? (
            <article className="max-w-5xl mx-auto text-foreground">
              <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-8 md:gap-10 items-start">
                <div className="rounded-2xl overflow-hidden border border-border bg-white/80">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                </div>
                <div className="space-y-6 hidden md:block">
                  {post.content.slice(0, 1).map((paragraph, index) =>
                    renderBlock(paragraph, `${post.id}-p-${index}`)
                  )}
                </div>
              </div>
              <div className="mt-8 space-y-6">
                {post.content.slice(0, 1).map((paragraph, index) => (
                  <div key={`${post.id}-p-mobile-${index}`} className="md:hidden">
                    {renderBlock(paragraph, `${post.id}-p-mobile-${index}`)}
                  </div>
                ))}
                {post.content.slice(1, 3).map((paragraph, index) =>
                  renderBlock(paragraph, `${post.id}-p-${index + 1}`)
                )}
              </div>
              {post.images && post.images.length > 0 && (
                <div className="mt-8 grid md:grid-cols-2 gap-6">
                  {post.images.map((img, index) => (
                    <div key={`${post.id}-img-${index}`} className="rounded-2xl overflow-hidden border border-border bg-white/80">
                      <img src={img} alt={`${post.title} ${index + 2}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-8 space-y-6">
                {post.content.slice(3).map((paragraph, index) =>
                  renderBlock(paragraph, `${post.id}-p-${index + 3}`)
                )}
              </div>
            </article>
          ) : (
            <article className="max-w-3xl mx-auto space-y-6 text-foreground">
              {post.content.map((paragraph, index) => renderBlock(paragraph, `${post.id}-p-${index}`))}
            </article>
          )}
        </div>
      </section>

      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto border-t border-border/70 mb-10" />
          <div className="max-w-3xl mx-auto px-8 sm:px-0">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg md:text-xl font-semibold text-foreground">
                Recent Posts
              </h3>
              <Link to="/blog/" className="text-sm font-semibold text-foreground hover:text-accent transition-colors">
                See All
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: index * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="bg-white border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <Link to={`/blog/${item.slug}/`} className="block h-full">
                    <div className="h-44 sm:h-70 overflow-hidden">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-2">
                        {item.date}
                      </div>
                      <div className="text-sm font-medium text-foreground line-clamp-2">
                        {item.title}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
              {!related.length && (
                <div className="text-sm text-muted-foreground">No recent posts yet.</div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default BlogDetail;
