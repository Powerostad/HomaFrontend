import { useSiteTranslation } from '@/i18n/siteCopy';
import { lazy, Suspense } from "react";
import { Navigate, BrowserRouter as Router, Route as RouterRoute, Routes as RouterRoutes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppProviders as AppProvider } from "./context/AppProviders";
import { Layout } from "./layout/Layout";

// Keep the existing loading boundary while loading page code only when its route is used.
import { HomaLoader } from "./components/HomaLoader";
import { ScrollToTop } from "./components/ScrollToTop";
const BlogPage = lazy(() => import("./blog/BlogPage").then(m => ({ default: m.BlogPage })));
const BasketPage = lazy(() => import("./pages/Basket").then(m => ({ default: m.BasketPage })));
const CollaborationPage = lazy(() => import("./pages/Collaboration/Page").then(m => ({ default: m.CollaborationPage })));
const ContactPage = lazy(() => import("./pages/Contact/Page").then(m => ({ default: m.ContactPage })));

const FAQPage = lazy(() => import("./pages/FAQ/Page").then(m => ({ default: m.FAQPage })));

import { InformationPage } from "./pages/Information/Page";

import { HostsLandingPage } from './pages/ProductLanding/HostsPage';
import { ProductLandingPage } from "./pages/ProductLanding/Page";
import { PublicShowcase } from "./pages/Explore/PublicShowcase";
const StudioProjectsDashboard = lazy(() => import("./pages/Studio/ProjectsDashboard").then(m => ({ default: m.StudioProjectsDashboard })));

// Try On Flow
const TryOnProgressPage = lazy(() => import("./pages/TryOn/ProgressPage").then(m => ({ default: m.TryOnProgressPage })));
const TryOnResultPage = lazy(() => import("./pages/TryOn/ResultPage").then(m => ({ default: m.TryOnResultPage })));
const TryOnUploadPage = lazy(() => import("./pages/TryOn/UploadPage").then(m => ({ default: m.TryOnUploadPage })));

// Conversational Studio
const StudioStartPage = lazy(() => import("./pages/RoomRedesign/intake/StudioStartPage").then(m => ({ default: m.StudioStartPage })));

// Account & Gallery
const AccountGalleryDetailPage = lazy(() => import("./pages/Account/GalleryDetailPage"));
const AccountGalleryPage = lazy(() => import("./pages/Account/GalleryPage"));

// Shared (public)
const SharedPage = lazy(() => import("./pages/Shared/SharedPage"));


// Loading Component - Now using HOMA Loader
const PageLoader = () => <HomaLoader />;
// Preview is compiled out of production and can only be activated on loopback.
const LocalStudioPreview = import.meta.env.DEV && import.meta.env.VITE_LOCAL_STUDIO_PREVIEW === 'true'
  && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  ? lazy(() => import('./pages/Studio/dev/LocalStudioPreview')) : null;
const LocalStudioCompare = import.meta.env.DEV && import.meta.env.MODE === 'studio-local'
  && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  ? lazy(() => import('./pages/StudioCompare/StudioComparePage')) : null;

const LocalPricingPreview = import.meta.env.DEV ? lazy(() => import('./pages/ProductLanding/PricingPreviewPage')) : null;
const LocalModelCompare = LocalStudioCompare ? lazy(() => import('./pages/StudioCompare/ModelComparePage')) : null;
const LocalDiscoveryPreview = (LocalStudioCompare || LocalStudioPreview) ? lazy(() => import('./pages/Studio/dev/DiscoveryPreview')) : null;
const LocalCatalogue = LocalStudioCompare ? lazy(() => import('./pages/Catalogue/CataloguePage')) : null;

// Keep query and hash when switching between Studio preview entry points.
function RouteRedirect({ to, room }: { to: string; room?: string }) {
  const { search, hash } = useLocation();
  if (!room) return <Navigate to={{ pathname: to, search, hash }} replace />;
  const params = new URLSearchParams(search);
  params.set('room', room);
  return <Navigate to={{ pathname: to, search: `?${params}`, hash }} replace />;
}

export default function App() {
  const { siteText } = useSiteTranslation();
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <AppProvider>
          <Suspense fallback={<PageLoader />}>
            <RouterRoutes>
            <RouterRoute path="/" element={<Layout />}>
              <RouterRoute index element={LocalStudioPreview ? <RouteRedirect to="/studio" /> : <ProductLandingPage />} />
              {LocalPricingPreview && <RouterRoute path="pricing-preview" element={<LocalPricingPreview />} />}
              <RouterRoute path="hosts" element={<HostsLandingPage />} />
              <RouterRoute path="explore" element={<PublicShowcase />} />
              <RouterRoute path="collaboration" element={<CollaborationPage />} />
              <RouterRoute path="basket" element={<BasketPage />} />
              <RouterRoute path="contact" element={<ContactPage />} />
              <RouterRoute path="faq" element={<FAQPage />} />
              <RouterRoute path="support" element={<InformationPage page="support" />} />
              <RouterRoute path="privacy" element={<InformationPage page="privacy" />} />
              <RouterRoute path="terms" element={<InformationPage page="terms" />} />

              {/* Shared gallery items (public, no auth) */}
              <RouterRoute path="s/:token" element={<SharedPage />} />

              {/* Studio starts the conversational flow. */}
              <RouterRoute path="studio" element={
                LocalStudioPreview ? <LocalStudioPreview /> : <StudioStartPage />
              } />
              <RouterRoute path="studio/hosts" element={<StudioStartPage host />} />
              {LocalDiscoveryPreview && <RouterRoute path="studio/preview" element={<LocalDiscoveryPreview />} />}
              {LocalCatalogue && <RouterRoute path="studio/catalogue" element={<ProtectedRoute fallback="modal"><LocalCatalogue /></ProtectedRoute>} />}
              <RouterRoute path="blog/*" element={<BlogPage />} />
              {LocalModelCompare && <RouterRoute path="studio/model-compare" element={<ProtectedRoute fallback="modal"><LocalModelCompare /></ProtectedRoute>} />}
              {(import.meta.env.DEV || import.meta.env.VITE_IMAGE_FIRST_ENABLED === 'true') && <RouterRoute path="studio/accommodation-test" element={<RouteRedirect to="/studio" room="accommodation_test" />} />}
              {LocalStudioCompare && <RouterRoute path="studio/compare" element={<ProtectedRoute fallback="modal"><LocalStudioCompare /></ProtectedRoute>} />}
              <RouterRoute path="studio/chat/:sessionId" element={
                LocalStudioPreview ? <LocalStudioPreview /> : <StudioStartPage />
              } />
              {/* Studio Projects - requires login */}
              <RouterRoute path="studio/projects" element={
                LocalStudioPreview ? <RouteRedirect to="/studio" /> : <ProtectedRoute fallback="modal">
                  <StudioProjectsDashboard />
                </ProtectedRoute>
              } />

              {/* Try On Flow (Simple/Light - Single Product) */}
              {/* New URL pattern: /try-on/:productId/upload|progress|result */}
              <RouterRoute path="try-on/:productId/upload" element={<TryOnUploadPage />} />
              <RouterRoute path="try-on/:productId/progress" element={<TryOnProgressPage />} />
              {/* Try-On result requires login - shows modal over blurred result */}
              <RouterRoute path="try-on/:productId/result" element={
                <ProtectedRoute fallback="modal">
                  <TryOnResultPage />
                </ProtectedRoute>
              } />

              {/* Account & User Space - Protected with modal */}
              <RouterRoute path="account/gallery" element={
                <ProtectedRoute fallback="modal">
                  <AccountGalleryPage />
                </ProtectedRoute>
              } />
              <RouterRoute path="account/gallery/:id" element={
                <ProtectedRoute fallback="modal">
                  <AccountGalleryDetailPage />
                </ProtectedRoute>
              } />
              <RouterRoute path="account/orders" element={
                <ProtectedRoute fallback="modal">
                  <div className="p-20 text-center">{siteText("صفحه سفارش‌ها (بزودی)")}</div>
                </ProtectedRoute>
              } />
              <RouterRoute path="account/settings" element={
                <ProtectedRoute fallback="modal">
                  <div className="p-20 text-center">{siteText("تنظیمات حساب (بزودی)")}</div>
                </ProtectedRoute>
              } />
            </RouterRoute>
          </RouterRoutes>
          </Suspense>
        </AppProvider>
      </Router>
    </ErrorBoundary>
  );
}
