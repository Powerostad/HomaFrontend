import { useSiteTranslation } from '@/i18n/siteCopy';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { trackFileSelected, trackSizeSelected, trackTryOnUploadViewed } from '../../analytics/events';
import { AuthModal } from '../../components/AuthModal';
import { ContextBar } from '../../components/ContextBar';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { Header } from '../../components/Header';
import { SizeSelectionModal, type SizeOption } from '../../components/SizeSelectionModal';
import { useProduct, useSession } from '../../context/AppProviders';
import { useAuth } from '../../context/AuthContext';
import { fetchProduct } from '../../services/productService';
import type { APIProduct } from '../../types/apiProduct';
import { apiProductToProduct } from '../../types/apiProduct';
import type { Product } from '../../types/product';
import { getAuthSessionId, getStoredTokens } from '../../utils/apiClient';
import { acceptsTryOnLogin, matchesTryOnProduct, useTryOnFlow } from './tryOnFlow';

/**
 * Extract available sizes from a product (handles backend variants, legacy sizes, and mock formats)
 *
 * The code in SizeOption is the variant ID (as string) which is sent as variant_id to the backend.
 *
 * @param product - Product from context (could be API or mock format)
 * @returns Array of size options with code (variant ID) and display label
 */
function getAvailableSizes(product: Product | APIProduct | null): SizeOption[] {
  if (!product) return [];

  // Check for new variants format (from backend API with variants array)
  const apiProduct = product as APIProduct;
  if (apiProduct.variants && apiProduct.variants.length > 0) {
    return apiProduct.variants.map((v) => ({
      code: String(v.id),
      display: v.labelFa,
    }));
  }

  // Check raw backend format with variants (snake_case, before transform)
  const rawProduct = product as unknown as {
    variants?: Array<{ id: number; label_fa: string }>;
  };
  if (rawProduct.variants && Array.isArray(rawProduct.variants) && rawProduct.variants.length > 0 && rawProduct.variants[0]?.label_fa) {
    return rawProduct.variants.map((v) => ({
      code: String(v.id),
      display: v.label_fa,
    }));
  }

  // Legacy: Check availableSizes (derived from variants in transformBackendProduct)
  if (apiProduct.availableSizes && apiProduct.availableSizes.length > 0) {
    const displayLabels = (apiProduct as unknown as { availableSizesDisplay?: string[] }).availableSizesDisplay;
    return apiProduct.availableSizes.map((code, index) => ({
      code,
      display: displayLabels?.[index] || code,
    }));
  }

  // Legacy: Check raw backend format (available_sizes - snake_case)
  const backendProduct = product as unknown as {
    available_sizes?: string[];
    available_sizes_display?: string[];
  };
  if (backendProduct.available_sizes && backendProduct.available_sizes.length > 0) {
    const displayLabels = backendProduct.available_sizes_display;
    return backendProduct.available_sizes.map((code, index) => ({
      code,
      display: displayLabels?.[index] || code,
    }));
  }

  // Check mock product format (variants.sizes)
  const mockProduct = product as Product;
  if (mockProduct.variants?.sizes && mockProduct.variants.sizes.length > 0) {
    return mockProduct.variants.sizes
      .filter((s) => s.available)
      .map((s) => ({ code: s.name, display: s.name }));
  }

  return [];
}

export function TryOnUploadPage() {
  const { productId = '' } = useParams<{ productId: string }>();
  const { isLoggedIn } = useAuth();
  return <ScopedUploadPage key={JSON.stringify([getAuthSessionId(), isLoggedIn, productId])} productId={productId} />;
}

function ScopedUploadPage({ productId }: { productId: string }) {
  const { siteValue, siteDirection } = useSiteTranslation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { trackKPI } = useSession();
  const { flow, state } = useTryOnFlow(productId);
  const { product: cachedProduct, setProduct } = useProduct();
  const [loadedProduct, setLoadedProduct] = useState<Product | null>(null);
  const product = loadedProduct ?? (matchesTryOnProduct(cachedProduct, productId) ? cachedProduct : null);
  const progressPath = `/try-on/${encodeURIComponent(productId)}/progress`;
  const hasJob = !!state.taskId || state.status === 'uploading';
  const { isLoggedIn, login } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auth modal state
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Size selection modal state
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [availableSizes, setAvailableSizes] = useState<SizeOption[]>([]);

  // Product loading state - prevents file selection before product is loaded
  const isProductLoading = !product;

  const hasValidAuth = () => {
    const tokens = getStoredTokens();
    return isLoggedIn && !!tokens?.access;
  };

  const ensureAuthenticated = () => {
    if (!hasValidAuth()) {
      setShowAuthModal(true);
      return false;
    }
    return true;
  };

  const mounted = useRef(false);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!productId) {
      toast.error(t('errors.productNotFound'));
      navigate('/explore');
      return;
    }
    if (product) {
      trackTryOnUploadViewed({ product_id: productId, product_name: product.name });
      return;
    }

    let active = true;
    void fetchProduct(productId).then((result) => {
      if (!active || !mounted.current || !flow.isCurrent()) return;
      if (result.success && result.data) {
        const loaded = apiProductToProduct(result.data);
        setLoadedProduct(loaded);
        setProduct(loaded);
      } else {
        toast.error(result.error || t('errors.productNotFound'));
        navigate('/explore');
      }
    }).catch(() => {
      if (!active || !mounted.current || !flow.isCurrent()) return;
      toast.error(t('errors.loadProductFailed'));
      navigate('/explore');
    });
    return () => { active = false; };
  }, [productId, product, setProduct, navigate, t, flow]);

  const proceed = (file: File, size: string | null) => {
    if (!mounted.current || !flow.isCurrent() || !ensureAuthenticated()) return;
    flow.select(file, size);
    // An existing job wins over a replacement photo.
    navigate(progressPath);
  };

  const EXAMPLES = {
    good: {
      label: t('tryOn.upload.goodExample'),
      image: '/images/studio/example-good.webp',
      caption: t('tryOn.upload.goodCaption')
    },
    bad: {
      label: t('tryOn.upload.badExample'),
      reason: t('tryOn.upload.badReason'),
      image: '/images/studio/example-bad.webp',
      caption: t('tryOn.upload.badCaption')
    }
  };

  /**
   * Handle file selection with size logic:
   * - 0 sizes: proceed without size
   * - 1 size: auto-select and proceed
   * - 2+ sizes: show modal for user selection
   */
  const handleFile = (file: File) => {
    // Guard: Ensure product is loaded before processing file
    if (!mounted.current || !flow.isCurrent() || !ensureAuthenticated()) return;
    if (!product) {
      toast.error(t('tryOn.upload.waitForProduct'));
      console.warn('[Upload] handleFile called with null product');
      return;
    }

    if (file && file.type.startsWith('image/')) {
      if (trackKPI) trackKPI('upload_started', { fileName: file.name, fileSize: file.size });
      trackFileSelected({ file_size: file.size, file_type: file.type, product_id: productId || '' });

      const sizes = getAvailableSizes(product);
      if (sizes.length <= 1) {
        proceed(file, sizes[0]?.code ?? null);
      } else {
        // Multiple sizes - show selection modal
        setPendingFile(file);
        setAvailableSizes(sizes);
        setShowSizeModal(true);
      }
    }
  };

  /**
   * Handle size selection from modal
   */
  const handleSizeSelect = (sizeCode: string) => {
    if (pendingFile) {
      trackSizeSelected({ product_id: productId || '', size_code: sizeCode });
      setShowSizeModal(false);
      setPendingFile(null);
      proceed(pendingFile, sizeCode);
    }
  };

  /**
   * Handle modal close without selection
   */
  const handleSizeModalClose = () => {
    setShowSizeModal(false);
    setPendingFile(null);
    // Reset file input so user can select again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    // Inform user they need to re-select
    toast.info(t('tryOn.upload.reselectImage'));
  };

  return (
    <div className="h-screen bg-[#FDFDFB] flex flex-col overflow-hidden relative" dir={siteDirection()}>
      
      {/* 1. HEADER & BREADCRUMBS */}
      <div className="relative z-[110] shrink-0 bg-[#FDFDFB] border-b border-black/[0.03]">
        <Header />
        <ContextBar
          items={[
            { label: t('nav.home'), href: '/' },
            { label: t('nav.explore'), href: '/explore' },
            { label: t('tryOn.upload.title') }
          ]}
        />
      </div>

      <main className="flex-1 flex flex-col w-full max-w-[1440px] mx-auto relative z-10 overflow-y-auto pb-32 scrollbar-hide bg-[#FDFDFB]">
        
        {/* 2. HERO AREA - Editorial Title with Spacing */}
        <div className="px-6 md:px-16 pt-6 pb-2">
          <div className="space-y-2">
            <h1 className="text-h2 md:text-h1 font-medium text-foreground tracking-tight" style={{ fontFamily: 'var(--font-family-vazirmatn)' }}>
              {t('tryOn.upload.title')}
            </h1>
            {siteValue(product && (
              <p className="text-p text-muted-foreground">
                {t('tryOn.upload.selectImageFor', { productName: product.name })}
              </p>
            ))}
            <div className="h-px w-full bg-foreground/[0.05]" />
          </div>
        </div>

        {/* 3. TEACHING SECTION - Editorial Layout (Restored Aspect Ratio) */}
        <div className="px-6 md:px-16 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 pt-4">
            {/* GOOD EXAMPLE */}
            <div className="space-y-3">
              <div className="relative aspect-[3/2] bg-white overflow-hidden border border-black/[0.03]">
                <ImageWithFallback src={EXAMPLES.good.image} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 bg-[#E1FF00] px-2 py-1 flex items-center z-20">
                  <span className="text-[10px] font-bold text-black" style={{ fontFamily: 'var(--font-family-vazirmatn)' }}>{t('tryOn.upload.good')}</span>
                </div>
              </div>
              <p className="text-[13px] text-black/80 font-medium leading-tight">{t('tryOn.upload.good')}: {siteValue(EXAMPLES.good.caption)}</p>
            </div>

            {/* BAD EXAMPLE */}
            <div className="space-y-3">
              <div className="relative aspect-[3/2] bg-white overflow-hidden border border-black/[0.03]">
                <ImageWithFallback src={EXAMPLES.bad.image} className="w-full h-full object-cover grayscale-[0.3]" />
                <div className="absolute top-3 right-3 bg-[#FF4F11] px-2 py-1 flex items-center z-20">
                  <span className="text-[10px] font-bold text-white" style={{ fontFamily: 'var(--font-family-vazirmatn)' }}>{t('tryOn.upload.bad')}</span>
                </div>
              </div>
              <p className="text-[13px] text-black/80 font-medium leading-tight">{t('tryOn.upload.bad')}: {siteValue(EXAMPLES.bad.caption)}</p>
            </div>
          </div>
        </div>

        {/* 4. PRESETS SECTION removed - Hairline Divider also removed to tighten space */}

      </main>

      {/* 5. STICKY BOTTOM ACTION BAR - Zara Home Hierarchy */}
      {siteValue(!showAuthModal && (
        <div className="fixed bottom-0 left-0 right-0 py-6 px-6 md:px-16 bg-[#FDFDFB]/95 backdrop-blur-md border-t border-black/[0.03] z-[120]">
          <div className="max-w-[1440px] mx-auto flex flex-col items-center gap-4">

            <div className="w-full max-w-[420px] flex flex-col items-center gap-4">
              {/* Primary Actions: Side by Side Grid */}
              {hasJob ? (
                <Link to={progressPath} className="h-12 px-4 rounded-md bg-interactive-primary text-content-inverse hover:bg-interactive-primary-hover active:bg-interactive-primary-active flex items-center justify-center">
                  {t('redesignJourney.retry')}
                </Link>
              ) : <div className="w-full grid grid-cols-2 gap-3">
                <button
                    onClick={() => {
                      if (!ensureAuthenticated()) return;
                      fileInputRef.current?.click();
                    }}
                    disabled={isProductLoading}
                    data-ph-capture-attribute-action="take_photo"
                    className={`h-12 text-[12px] font-medium uppercase tracking-[0.1em] transition-all flex items-center justify-center ${
                      isProductLoading
                        ? 'bg-black/50 text-white/70 cursor-not-allowed'
                        : 'bg-black text-white hover:bg-black/90 active:scale-[0.98]'
                    }`}
                >
                    <span>{siteValue(isProductLoading ? t('common.loading') : t('tryOn.upload.takePhoto'))}</span>
                </button>

                <button
                    onClick={() => {
                      if (!ensureAuthenticated()) return;
                      fileInputRef.current?.click();
                    }}
                    disabled={isProductLoading}
                    data-ph-capture-attribute-action="select_gallery"
                    className={`h-12 border text-[12px] font-medium uppercase tracking-[0.1em] transition-all flex items-center justify-center ${
                      isProductLoading
                        ? 'bg-white/50 border-black/5 text-black/50 cursor-not-allowed'
                        : 'bg-white border-black/10 text-black hover:bg-black/[0.02] active:scale-[0.98]'
                    }`}
                >
                    <span>{siteValue(isProductLoading ? t('common.wait') : t('tryOn.upload.gallery'))}</span>
                </button>
              </div>}

              {/* Tertiary: Minimal Text Link removed as requested */}
            </div>
          </div>
        </div>
      ))}

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {/* Size Selection Modal (for rugs with multiple sizes) */}
      <SizeSelectionModal
        isOpen={showSizeModal}
        sizes={availableSizes}
        productName={product?.name}
        onSelect={handleSizeSelect}
        onClose={handleSizeModalClose}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(user, tokens) => {
          if (!mounted.current || !acceptsTryOnLogin(flow.isCurrent(), tokens)) return;
          void login(user, tokens);
          setShowAuthModal(false);
        }}
      />
    </div>
  );
}