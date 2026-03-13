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
const Contact = lazy(() => import("./pages/Contact"));
const PromotionalPage = lazy(() => import("./pages/PromotionalPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Lazy load admin components
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminLeads = lazy(() => import("./pages/admin/AdminLeads"));
const AdminQuotes = lazy(() => import("./pages/admin/AdminQuotes"));
const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminFaqs = lazy(() => import("./pages/admin/AdminFaqs"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminHomeProducts = lazy(() => import("./pages/admin/AdminHomeProducts"));
const AdminHeroSlides = lazy(() => import("./pages/admin/AdminHeroSlides"));
const AdminTeamMembers = lazy(() => import("./pages/admin/AdminTeamMembers"));

import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { heroSlides } from "@/data/mockData";
import { fetchSettings } from "@/lib/api";

const queryClient = new QueryClient();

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

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading, token, isAdmin } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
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
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
            <Route path="/admin/leads" element={<ProtectedAdminRoute><AdminLeads /></ProtectedAdminRoute>} />
            <Route path="/admin/quotes" element={<ProtectedAdminRoute><AdminQuotes /></ProtectedAdminRoute>} />
            <Route path="/admin/contacts" element={<ProtectedAdminRoute><AdminContacts /></ProtectedAdminRoute>} />
            <Route path="/admin/products" element={<ProtectedAdminRoute><AdminProducts /></ProtectedAdminRoute>} />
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
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          {/* <Route path="/videos" element={<Videos />} /> */}
          <Route path="/contact" element={<Contact />} />
          <Route path="/promotional-page" element={<PromotionalPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
      <FloatingButtons />
      <QuoteModal />
    </>
  );
};

const App = () => {
  const [isBootReady, setIsBootReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const preloadCriticalAssets = async () => {
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      // Fetch settings early so we can preload ALL hero slide media (smooth UX)
      let slides: any[] = heroSlides as any[];
      try {
        const s = await fetchSettings();
        if (Array.isArray((s as any)?.heroSlides) && (s as any).heroSlides.length) {
          slides = (s as any).heroSlides as any[];
        }
      } catch {
        // fallback to mock slides
      }

      await Promise.all([
        ...slides
          .map((slide) => {
            const type = slide?.type === 'video' ? 'video' : 'image';
            if (type === 'video') {
              const src = isMobile
                ? (slide?.mobileVideoUrl || slide?.videoUrl)
                : (slide?.videoUrl || slide?.mobileVideoUrl);
              return typeof src === 'string' ? preloadVideo(src) : Promise.resolve();
            }
            const src = isMobile
              ? (slide?.mobileImgUrl || slide?.imageUrl)
              : (slide?.imageUrl || slide?.mobileImgUrl);
            return typeof src === 'string' ? preloadImage(src) : Promise.resolve();
          }),
        import("./pages/Index"),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);

      if (!cancelled) setIsBootReady(true);
    };

    preloadCriticalAssets();
    return () => {
      cancelled = true;
    };
  }, []);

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
            <LoadingScreen />
          )}
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
