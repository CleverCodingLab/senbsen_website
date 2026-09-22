import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { type PointerEvent, useRef, useState } from 'react';
import { useProductDescriptionSplit } from '@/hooks/useProductDescriptionSplit';
import { ChevronLeft, Download, Loader2, Play, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductBySlug } from '@/hooks/useWebsiteData';
import { useQuoteModal } from '@/hooks/useQuoteModal';
import factoryImage from '@/assets/factory-floor.webp';
import themeImage from '@/assets/pdp-banner.webp';
import { Seo } from '@/components/seo/Seo';
import { buildProductDetailSeo, NOINDEX_SEO } from '@/config/pageSeo';
import {
  getDefaultOgImageUrl,
  getSiteUrl,
  resolveAbsoluteMediaUrl,
  SITE_BRAND,
} from '@/config/seo';
import { RichTextContent } from '@/components/RichTextContent';
import { stripHtml } from '@/lib/richText';

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading } = useProductBySlug(slug);
  const { openModal } = useQuoteModal();
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPdfDownloading, setIsPdfDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);

  const { measureHostRef, rightHtml, belowHtml } = useProductDescriptionSplit(
    product?.fullDescription?.trim() ? product.fullDescription : '',
    galleryRef,
    headerRef,
    rightColumnRef
  );
  const hasDescriptionBelow = Boolean(belowHtml);

  if (isLoading) {
    return (
      <main className="min-h-screen pt-20 md:pt-24 flex items-center justify-center">
        <Seo {...NOINDEX_SEO.productLoading} />
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen pt-20 md:pt-24 flex items-center justify-center">
        <Seo {...NOINDEX_SEO.productNotFound} />
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold text-foreground mb-4">
            Product Not Found
          </h1>
          <Button asChild>
            <Link to="/products/">Back to Products</Link>
          </Button>
        </div>
      </main>
    );
  }

  const heroBgImage = product.images?.[0] || product.image || factoryImage;
  const pdfFileName = product.pdfUrl
    ? decodeURIComponent(
      product.pdfUrl.split('/').pop()?.split('?')[0] || `${product.slug}.pdf`
    )
    : undefined;
  const handlePdfDownload = async () => {
    if (!product.pdfUrl || isPdfDownloading) return;
    const minIndicatorMs = 700;
    const startedAt = Date.now();
    setIsPdfDownloading(true);
    setDownloadProgress(0);

    try {
      const response = await fetch(product.pdfUrl);
      if (!response.ok) throw new Error('Failed to fetch PDF');

      const totalBytes = Number(response.headers.get('content-length') || 0);
      const hasKnownTotal = Number.isFinite(totalBytes) && totalBytes > 0;
      if (!hasKnownTotal) {
        progressTimerRef.current = setInterval(() => {
          setDownloadProgress((prev) => {
            if (prev === null) return 10;
            if (prev >= 90) return prev;
            return prev + 5;
          });
        }, 120);
      }
      const reader = response.body?.getReader();
      const chunks: Uint8Array[] = [];
      let loadedBytes = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            loadedBytes += value.length;
            if (hasKnownTotal) {
              const progress = Math.min(
                100,
                Math.max(1, Math.round((loadedBytes / totalBytes) * 100))
              );
              setDownloadProgress(progress);
            }
          }
        }
      }

      const blob = chunks.length
        ? new Blob(chunks as BlobPart[], {
          type: response.headers.get('content-type') || 'application/pdf',
        })
        : await response.blob();

      setDownloadProgress(100);
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = pdfFileName || `${product.slug}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback if CORS blocks blob download: open PDF in a new tab.
      window.open(product.pdfUrl, '_blank', 'noopener,noreferrer');
    } finally {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      const elapsed = Date.now() - startedAt;
      if (elapsed < minIndicatorMs) {
        await new Promise((resolve) => setTimeout(resolve, minIndicatorMs - elapsed));
      }
      setIsPdfDownloading(false);
      setDownloadProgress(null);
    }
  };
  const showNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % product.images.length);
  };
  const showPrevImage = () => {
    setActiveImageIndex((prev) =>
      (prev - 1 + product.images.length) % product.images.length
    );
  };
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };
  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;

    const swipeDistance = pointerStartX.current - e.clientX;
    const swipeThreshold = 30;

    if (swipeDistance > swipeThreshold) showNextImage();
    if (swipeDistance < -swipeThreshold) showPrevImage();

    pointerStartX.current = null;
  };

  const siteUrl = getSiteUrl();
  const productPageUrl = siteUrl ? `${siteUrl}/products/${product.slug}/` : `/products/${product.slug}/`;
  const primaryImage =
    resolveAbsoluteMediaUrl(product.image || product.images?.[0]) ?? getDefaultOgImageUrl();
  const productImages = (product.images?.length ? product.images : [product.image])
    .map((src) => resolveAbsoluteMediaUrl(src))
    .filter((src): src is string => !!src);
  const productLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      product.shortDescription ||
      (product.fullDescription ? stripHtml(product.fullDescription) : undefined),
    image: productImages.length ? productImages : [primaryImage],
    sku: product.slug,
    brand: {
      '@type': 'Brand',
      name: SITE_BRAND,
    },
    offers: {
      '@type': 'Offer',
      url: productPageUrl,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: SITE_BRAND,
      },
    },
  };

  return (
    <main className="min-h-screen">
      <Seo
        {...buildProductDetailSeo(product)}
        ogType="website"
        image={product.image || product.images?.[0]}
        structuredData={[productLd]}
      />
      {/* Hero Section - same as Products / Contact */}
      <section className="relative p-2 md:p-[6px]">
        <div className="relative h-[18vh] min-h-[130px] md:h-[35vh] md:min-h-[280px] w-full overflow-hidden rounded-[2rem] md:rounded-[3rem] border-2 border-border/30">
          <div className="absolute inset-0">
            <img
              src={themeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {/* <div className="absolute inset-0 hero-overlay" /> */}
          </div>
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-8"
            >
              <h1 className="font-display text-2xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-2">
                {product.name}
              </h1>
              <p className="text-sm md:text-xl text-primary-foreground/80 max-w-2xl mx-auto px-4">
                {product.category}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              Home
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link
              to="/products/"
              className="text-muted-foreground hover:text-foreground"
            >
              Products
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-foreground font-medium">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8">
        <div
          ref={measureHostRef}
          className="pointer-events-none absolute left-0 top-0 -z-10 h-0 overflow-hidden opacity-0"
          aria-hidden
        />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-x-8 lg:items-start">
          {/* Gallery */}
          <motion.div
            ref={galleryRef}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-start-1 lg:row-start-1"
          >
            <div className="space-y-3">
              <div
                className="aspect-[4/3] touch-pan-y overflow-hidden rounded-2xl bg-muted"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
              >
                <img
                  src={product.images[activeImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              </div>

              <div className="flex gap-3 flex-wrap">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${activeImageIndex === index
                      ? 'border-accent'
                      : 'border-transparent hover:border-muted-foreground/30'
                      }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Title + description beside image (right column) */}
          <motion.div
            ref={rightColumnRef}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="min-w-0 lg:col-start-2 lg:row-start-1"
          >
            <div ref={headerRef}>
              <div className="flex items-center gap-4 mb-6">
                <Link
                  to="/products/"
                  className="inline-flex items-center gap-1 text-accent hover:underline text-sm font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Products
                </Link>

                <span className="inline-block px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">
                  {product.category}
                </span>
              </div>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                {product.name}
              </h1>
            </div>

            {rightHtml && (
              <div className={hasDescriptionBelow ? 'text-lg' : 'mb-6 text-lg'}>
                <RichTextContent variant="product" content={rightHtml} />
              </div>
            )}

            {!hasDescriptionBelow && (
              <>
                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 mb-6 mt-6">
                  <Button
                    onClick={openModal}
                    className="bg-foreground hover:bg-accent text-white font-semibold shadow-accent-glow"
                  >
                    Get A Quote
                  </Button>
                  {product.pdfUrl && (
                    <Button
                      variant="outline"
                      onClick={handlePdfDownload}
                      disabled={isPdfDownloading}
                      className="hover:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isPdfDownloading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      {isPdfDownloading
                        ? (downloadProgress !== null ? `Downloading... ${downloadProgress}%` : 'Downloading...')
                        : 'Download PDF'}
                    </Button>
                  )}
                </div>

                {/* Features */}
                <div className="mb-6">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-3">
                    Key Features
                  </h3>
                  <ul className="space-y-2">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {/* Specifications */}
            {/* <div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-3">
                Specifications
              </h3>
              <div className="bg-muted/50 rounded-xl p-4">
                <table className="w-full">
                  <tbody>
                    {Object.entries(product.specifications).map(
                      ([key, value], index) => (
                        <tr key={key} className="border-b border-border last:border-0">
                          <td className="py-2 text-muted-foreground">{key}</td>
                          <td className="py-2 text-foreground font-medium text-right">
                            {value}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div> */}
          </motion.div>

          {/* Row 2: overflow description (left) parallel to buttons + features (right) */}
          {hasDescriptionBelow && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start"
              >
                <div className="text-lg">
                  <RichTextContent variant="product" content={belowHtml} />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="min-w-0 lg:col-start-2 lg:row-start-2 lg:self-start"
              >
                <div className="flex flex-wrap gap-3 mb-6">
                  <Button
                    onClick={openModal}
                    className="bg-foreground hover:bg-accent text-white font-semibold shadow-accent-glow"
                  >
                    Get A Quote
                  </Button>
                  {product.pdfUrl && (
                    <Button
                      variant="outline"
                      onClick={handlePdfDownload}
                      disabled={isPdfDownloading}
                      className="hover:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isPdfDownloading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      {isPdfDownloading
                        ? (downloadProgress !== null ? `Downloading... ${downloadProgress}%` : 'Downloading...')
                        : 'Download PDF'}
                    </Button>
                  )}
                </div>

                <div className="mb-6">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-3">
                    Key Features
                  </h3>
                  <ul className="space-y-2">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </div>

      {/* Video Modal */}
      {isVideoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-foreground/80 backdrop-blur-sm"
            onClick={() => setIsVideoOpen(false)}
          />
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden">
            <button
              onClick={() => setIsVideoOpen(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <iframe
              src={product.videoUrl}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default ProductDetail;
