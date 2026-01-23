import { Suspense, lazy } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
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

const queryClient = new QueryClient();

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
  const isPromotionalPage = location.pathname === '/' || location.pathname === '/promotional-page';
  const isNotFoundPage = location.pathname !== '/';


  const isAdminRoute = location.pathname.startsWith('/admin');

  // here i disable the link remove  && false for enable
  if (isAdminRoute && false) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
        <Route path="/admin/leads" element={<ProtectedAdminRoute><AdminLeads /></ProtectedAdminRoute>} />
        <Route path="/admin/quotes" element={<ProtectedAdminRoute><AdminQuotes /></ProtectedAdminRoute>} />
        <Route path="/admin/contacts" element={<ProtectedAdminRoute><AdminContacts /></ProtectedAdminRoute>} />
        <Route path="/admin/products" element={<ProtectedAdminRoute><AdminProducts /></ProtectedAdminRoute>} />
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <>
      {!isPromotionalPage && !isNotFoundPage && <Navbar />}
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<PromotionalPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      {!isPromotionalPage && <Footer />}
      {!isPromotionalPage && !isNotFoundPage && <FloatingButtons />}
      <QuoteModal />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
