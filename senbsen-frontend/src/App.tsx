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

import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { heroSlides } from "@/data/mockData";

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
  const { user, isLoading, token } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!token) return <Navigate to="/admin/login" replace />;

  // If we have a token, assume user is authenticated
  // Backend will handle admin role verification for API calls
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
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
          <Route path="/admin/leads" element={<ProtectedAdminRoute><AdminLeads /></ProtectedAdminRoute>} />
          <Route path="/admin/quotes" element={<ProtectedAdminRoute><AdminQuotes /></ProtectedAdminRoute>} />
          <Route path="/admin/contacts" element={<ProtectedAdminRoute><AdminContacts /></ProtectedAdminRoute>} />
          <Route path="/admin/products" element={<ProtectedAdminRoute><AdminProducts /></ProtectedAdminRoute>} />
          <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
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
      const videoSlide = heroSlides.find((slide) => slide.type === "video") as
        | { videoUrl?: string; mobileVideoUrl?: string }
        | undefined;
      const firstImageSlide = heroSlides.find((slide) => slide.type === "image") as
        | { imageUrl?: string; mobileImgUrl?: string }
        | undefined;

      const criticalVideoSrc = isMobile
        ? (videoSlide?.mobileVideoUrl || videoSlide?.videoUrl)
        : (videoSlide?.videoUrl || videoSlide?.mobileVideoUrl);
      const criticalImageSrc = isMobile
        ? (firstImageSlide?.mobileImgUrl || firstImageSlide?.imageUrl)
        : (firstImageSlide?.imageUrl || firstImageSlide?.mobileImgUrl);

      await Promise.all([
        preloadImage(criticalImageSrc),
        preloadVideo(criticalVideoSrc),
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
