import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CartProvider, useCart } from './context/CartContext';
import { useLenis } from './hooks/useLenis';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { PageLoader } from './components/PageLoader';
import { ScrollToTop } from './components/ScrollToTop';
import { ADMIN_SECRET_PATH } from './data/adminAuth';

const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'));

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname === ADMIN_SECRET_PATH || location.pathname === `${ADMIN_SECRET_PATH}/`;

  const { isCartOpen, isSearchOpen } = useCart();
  useLenis(isAdminRoute || isCartOpen || isSearchOpen);

  if (isAdminRoute) {
    return (
      <main id="main-content" className="min-h-screen bg-[#0F0D0B]">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path={ADMIN_SECRET_PATH} element={<AdminPortalPage />} />
            <Route path={`${ADMIN_SECRET_PATH}/`} element={<AdminPortalPage />} />
          </Routes>
        </Suspense>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-sand-50 text-brown-900">
      <ScrollToTop />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
