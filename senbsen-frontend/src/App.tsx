import { Suspense, lazy, useEffect, useState } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LoadingScreen from "@/components/LoadingScreen";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingButtons from "@/components/layout/FloatingButtons";
import QuoteModal from "@/components/QuoteModal";

// Lazy load pages for better performance
const Index = lazy(() => import("./pages/Index"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Videos = lazy(() => import("./pages/Videos"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const PromotionalPage = lazy(() => import("./pages/PromotionalPage"));
const ThankYou = lazy(() => import("./pages/ThankYou"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Lazy load admin components
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminLeads = lazy(() => import("./pages/admin/AdminLeads"));
const AdminQuotes = lazy(() => import("./pages/admin/AdminQuotes"));
const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminBlogPosts = lazy(() => import("./pages/admin/AdminBlogPosts"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminFaqs = lazy(() => import("./pages/admin/AdminFaqs"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminHomeProducts = lazy(() => import("./pages/admin/AdminHomeProducts"));
const AdminHeroSlides = lazy(() => import("./pages/admin/AdminHeroSlides"));
const AdminTeamMembers = lazy(() => import("./pages/admin/AdminTeamMembers"));

import { AuthProvider } from "@/hooks/AuthProvider";
import { useAuth } from "@/hooks/useAuth";
import { heroSlides } from "@/data/mockData";
import { fetchSettings } from "@/lib/api";

const queryClient = new QueryClient();
type PreloadableSlide = {
  type?: "image" | "video";
  videoUrl?: string;
  mobileVideoUrl?: string;
  imageUrl?: string;
  mobileImgUrl?: string;
};

type SettingsWithHeroSlides = {
  heroSlides?: unknown;
};

type IdleCapableWindow = Window &
  typeof globalThis & {
    requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
  };

const hasHeroSlides = (settings: SettingsWithHeroSlides): settings is { heroSlides: PreloadableSlide[] } =>
  Array.isArray(settings.heroSlides) && settings.heroSlides.length > 0;

const getPlayableVideoSrc = (src: string | undefined, isIOS: boolean) => {
  if (!src) return undefined;
  return isIOS && src.toLowerCase().endsWith(".webm")
    ? src.replace(/\.webm(\?.*)?$/i, ".mp4$1")
    : src;
};

const preloadImage = (src?: string) =>
  new Promise<void>((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.src = src;
    if (img.complete) {
      resolve();
      return;
    }
    img.onload = () => resolve();
    img.onerror = () => resolve();
  });

const preloadVideo = (src?: string) =>
  new Promise<void>((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const video = document.createElement("video");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      cleanup();
      resolve();
    };
    const cleanup = () => {
      video.onloadeddata = null;
      video.oncanplay = null;
      video.oncanplaythrough = null;
      video.onerror = null;
    };
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.src = src;
    video.load();
    video.onloadeddata = finish;
    video.oncanplay = finish;
    video.oncanplaythrough = finish;
    video.onerror = finish;
    window.setTimeout(finish, 20000);
  });

const preloadSlideAsset = (slide: PreloadableSlide | undefined, isMobile: boolean, isIOS: boolean) => {
  if (!slide) return Promise.resolve();

  if (slide.type === "video") {
    const rawSrc = isMobile ? (slide.mobileVideoUrl || slide.videoUrl) : (slide.videoUrl || slide.mobileVideoUrl);
    const src = getPlayableVideoSrc(rawSrc, isIOS);
    return typeof src === "string" && src ? preloadVideo(src) : Promise.resolve();
  }

  const src = isMobile ? (slide.mobileImgUrl || slide.imageUrl) : (slide.imageUrl || slide.mobileImgUrl);
  return typeof src === "string" && src ? preloadImage(src) : Promise.resolve();
};

const queueBackgroundHeroPreload = (slides: PreloadableSlide[], isMobile: boolean, isIOS: boolean) => {
  const remainingSlides = slides.slice(1);
  if (!remainingSlides.length) return;
  const idleWindow = window as IdleCapableWindow;

  const preloadRest = () => {
    void Promise.all(remainingSlides.map((slide) => preloadSlideAsset(slide, isMobile, isIOS)));
  };

  if (typeof idleWindow.requestIdleCallback === "function") {
    idleWindow.requestIdleCallback(() => preloadRest(), { timeout: 2500 });
    return;
  }

  window.setTimeout(preloadRest, 1200);
};

const getSlideAssetForViewport = (slide: PreloadableSlide | undefined, isMobile: boolean, isIOS: boolean) => {
  if (!slide) return undefined;

  if (slide.type === "video") {
    const rawSrc = isMobile ? (slide.mobileVideoUrl || slide.videoUrl) : (slide.videoUrl || slide.mobileVideoUrl);
    const src = getPlayableVideoSrc(rawSrc, isIOS);
    return typeof src === "string" && src ? { type: "video" as const, src } : undefined;
  }

  const src = isMobile ? (slide.mobileImgUrl || slide.imageUrl) : (slide.imageUrl || slide.mobileImgUrl);
  return typeof src === "string" && src ? { type: "image" as const, src } : undefined;
};

const injectPreloadLink = (asset: { type: "image" | "video"; src: string } | undefined) => {
  if (!asset || typeof document === "undefined") return () => { };
  if (asset.type === "video") return () => { };

  const href = asset.src;
  let link = document.head.querySelector(`link[data-codex-preload="hero"][href="${href}"]`) as HTMLLinkElement | null;
  let created = false;

  if (!link) {
    link = document.createElement("link");
    link.rel = "preload";
    link.as = asset.type;
    link.href = href;
    link.setAttribute("data-codex-preload", "hero");
    link.fetchPriority = "high";
    document.head.appendChild(link);
    created = true;
  }

  return () => {
    if (created && link?.parentNode) {
      link.parentNode.removeChild(link);
    }
  };
};

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const AdminLoadingMessage = () => (
  <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
    Loading...
  </div>
);

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading, token, isAdmin } = useAuth();

  if (isLoading) return <AdminLoadingMessage />;
  if (!token || !user || !isAdmin) return <Navigate to="/admin/login" replace />;

  return <AdminLayout>{children}</AdminLayout>;
};

const AppLayout = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [showEntranceMask, setShowEntranceMask] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowEntranceMask(false), 350);
    return () => clearTimeout(timer);
  }, []);

  // Handle admin routes
  if (isAdminRoute) {
    return (
      <div className="[--primary:var(--accent)] [--primary-foreground:0_0%_100%] [--accent-foreground:0_0%_100%]">
        <Suspense fallback={<AdminLoadingMessage />}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
            <Route path="/admin/leads" element={<ProtectedAdminRoute><AdminLeads /></ProtectedAdminRoute>} />
            <Route path="/admin/quotes" element={<ProtectedAdminRoute><AdminQuotes /></ProtectedAdminRoute>} />
            <Route path="/admin/contacts" element={<ProtectedAdminRoute><AdminContacts /></ProtectedAdminRoute>} />
            <Route path="/admin/products" element={<ProtectedAdminRoute><AdminProducts /></ProtectedAdminRoute>} />
            <Route path="/admin/blog-posts" element={<ProtectedAdminRoute><AdminBlogPosts /></ProtectedAdminRoute>} />
            <Route path="/admin/home-products" element={<ProtectedAdminRoute><AdminHomeProducts /></ProtectedAdminRoute>} />
            <Route path="/admin/hero-slides" element={<ProtectedAdminRoute><AdminHeroSlides /></ProtectedAdminRoute>} />
            <Route path="/admin/team" element={<ProtectedAdminRoute><AdminTeamMembers /></ProtectedAdminRoute>} />
            <Route path="/admin/categories" element={<ProtectedAdminRoute><AdminCategories /></ProtectedAdminRoute>} />
            <Route path="/admin/faqs" element={<ProtectedAdminRoute><AdminFaqs /></ProtectedAdminRoute>} />
            <Route path="/admin/settings" element={<ProtectedAdminRoute><AdminSettings /></ProtectedAdminRoute>} />
            <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {showEntranceMask && (
          <motion.div
            key="app-entrance-mask"
            className="fixed inset-0 z-[9998] bg-[#0f1419] pointer-events-none"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
      <Navbar />
      <Suspense fallback={<LoadingScreen complete />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          {/* <Route path="/videos" element={<Videos />} /> */}
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetail />} />
          <Route path="/contact" element={<Contact />} />
          {/* <Route path="/promotional-page" element={<PromotionalPage />} /> */}
          <Route path="/bundle-package" element={<PromotionalPage />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
      <FloatingButtons />
      <QuoteModal />
    </>
  );
};

const isPrerenderEnvironment = () =>
  typeof window !== "undefined" &&
  (navigator.webdriver === true ||
    /HeadlessChrome|Chrome-Lighthouse|Puppeteer/i.test(window.navigator.userAgent));

const App = () => {
  const isAdminEntry =
    typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
  const isPrerender = isPrerenderEnvironment();
  const [isBootLoadComplete, setIsBootLoadComplete] = useState(isAdminEntry || isPrerender);
  const [isBootReady, setIsBootReady] = useState(isAdminEntry || isPrerender);

  useEffect(() => {
    if (isAdminEntry || isPrerender) {
      return;
    }

    let cancelled = false;
    let finishTimer: number | undefined;

    const preloadCriticalAssets = async () => {
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      let slides: PreloadableSlide[] = heroSlides as unknown as PreloadableSlide[];
      let cleanupPreloadLink = () => { };
      try {
        const s = await fetchSettings();
        queryClient.setQueryData(['public-settings'], s);
        if (hasHeroSlides(s)) {
          slides = s.heroSlides;
        }
      } catch {
        // fallback to mock slides
      }

      cleanupPreloadLink = injectPreloadLink(getSlideAssetForViewport(slides[0], isMobile, isIOS));

      await Promise.all([
        preloadSlideAsset(slides[0], isMobile, isIOS),
        import("./pages/Index"),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);

      if (!cancelled) {
        setIsBootLoadComplete(true);
        queueBackgroundHeroPreload(slides, isMobile, isIOS);
        finishTimer = window.setTimeout(() => {
          setIsBootReady(true);
        }, 320);
      } else {
        cleanupPreloadLink();
      }
    };

    preloadCriticalAssets();
    return () => {
      cancelled = true;
      if (finishTimer) {
        window.clearTimeout(finishTimer);
      }
    };
  }, [isAdminEntry, isPrerender]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          {isBootReady ? (
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <ScrollToTop />
              <AppLayout />
            </BrowserRouter>
          ) : (
            <LoadingScreen complete={isBootLoadComplete} />
          )}
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
