import { useSiteTranslation } from '@/i18n/siteCopy';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AuthModal } from '../../components/AuthModal';
import { Header } from '../../components/Header';
import { ProgressScreen, type ProgressStep } from '../../components/ProgressScreen';
import { useAuth } from '../../context/AppProviders';
import type { User } from '../../context/AuthContext';
import { useNavigationGuard } from '../../hooks/useNavigationGuard';
import { acceptsTryOnLogin, tryOnResultUrl, useTryOnFlow } from './tryOnFlow';

export function TryOnProgressPage() {
  const { siteValue, siteDirection } = useSiteTranslation();
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();
  const { t } = useTranslation();
  const { isLoggedIn, isInitialized, login } = useAuth();
  const { flow, state } = useTryOnFlow(productId ?? '');
  const { file, restoring, taskId, result, status: processingStatus, progress: processingProgress, error: processingError } = state;

  // 3 steps with sub-messages for TryOn flow
  const STEPS: ProgressStep[] = useMemo(() => [
    {
      label: t('tryOn.progress.step1Label', 'درک فضا'),
      subMessages: [
        { text: t('tryOn.progress.step1Msg1', 'بررسی نور و ابعاد فضا...'), delayMs: 0 },
        { text: t('tryOn.progress.step1Msg2', 'تحلیل حال‌وهوای اتاق...'), delayMs: 2000 },
      ],
      estimatedSec: 8,
    },
    {
      label: t('tryOn.progress.step2Label', 'تطبیق محصول'),
      subMessages: [
        { text: t('tryOn.progress.step2Msg1', 'جایگذاری محصول در فضا...'), delayMs: 0 },
        { text: t('tryOn.progress.step2Msg2', 'تنظیم ابعاد و سایه‌زنی...'), delayMs: 3000 },
      ],
      estimatedSec: 10,
    },
    {
      label: t('tryOn.progress.step3Label', 'ساخت نتیجه'),
      subMessages: [
        { text: t('tryOn.progress.step3Msg1', 'رندر نهایی تصویر...'), delayMs: 0 },
        { text: t('tryOn.progress.step3Msg2', 'بهینه‌سازی کیفیت...'), delayMs: 3000 },
      ],
      estimatedSec: 8,
    },
  ], [t]);

  // 4 rotating tips about product visualization
  const TIPS = useMemo(() => [
    t('tryOn.progress.tip1', 'نور طبیعی بهترین نتیجه رو میده'),
    t('tryOn.progress.tip2', 'هر چه زاویه عکس صاف‌تر باشه، نتیجه واقعی‌تره'),
    t('tryOn.progress.tip3', 'تصویر با کیفیت بالا = نتیجه بهتر'),
    t('tryOn.progress.tip4', 'بعد از دیدن نتیجه، می‌تونی تو گالریت ذخیره‌ش کنی'),
  ], [t]);

  const [phase, setPhase] = useState(0);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const bgImage = preview?.file === file ? preview?.url ?? null : null;
  const routeScope = useRef<string | null>(null);
  useLayoutEffect(() => {
    routeScope.current = flow.key;
    return () => { routeScope.current = null; };
  }, [flow]);

  const isProcessing = processingStatus === 'uploading' || processingStatus === 'processing';
  useNavigationGuard(isProcessing);

  useLayoutEffect(() => {
    if (productId && isInitialized && isLoggedIn) return flow.attach();
  }, [flow, productId, isInitialized, isLoggedIn]);

  useEffect(() => {
    if (!isInitialized || !flow.isCurrent()) return;
    if (!productId) {
      toast.error(t('errors.productNotFound'));
      navigate('/explore', { replace: true });
    } else if (isLoggedIn && result) {
      navigate(tryOnResultUrl(productId, result), { replace: true });
    } else if (!restoring && !file && !taskId && !result && processingStatus === 'idle') {
      toast.error(t('tryOn.progress.fileNotSelected'));
      navigate(`/try-on/${encodeURIComponent(productId)}/upload`, { replace: true });
    }
  }, [productId, flow, isInitialized, isLoggedIn, result, restoring, file, taskId, processingStatus, navigate, t]);

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (flow.isCurrent()) setPreview({ file, url: String(reader.result) });
    };
    reader.readAsDataURL(file);
    return () => {
      reader.onload = null;
      if (reader.readyState === FileReader.LOADING) reader.abort();
    };
  }, [file, flow]);

  useEffect(() => {
    setPhase(0);
    if (!isProcessing) return;
    const phaseInterval = setInterval(() => setPhase((p) => Math.min(p + 1, 2)), 3000);
    return () => clearInterval(phaseInterval);
  }, [flow, isProcessing]);

  const handleAuthSuccess = (userData: User, tokens: { access: string; refresh: string }) => {
    if (routeScope.current === flow.key && acceptsTryOnLogin(flow.isCurrent(), tokens)) void login(userData, tokens);
  };

  const handleAuthClose = () => {
    navigate(`/try-on/${encodeURIComponent(productId ?? '')}/upload`);
  };

  // Error state UI
  if (processingStatus === 'error') {
    return (
      <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-background flex flex-col items-center justify-center font-vazirmatn text-foreground" dir={siteDirection()}>
        {/* Background */}
        <div className="absolute inset-0 z-0">
          {siteValue(bgImage ? (
            <>
              <img
                src={bgImage}
                alt="Background"
                className="w-full h-full object-cover blur-[80px] scale-110 opacity-40"
              />
              <div className="absolute inset-0 bg-white/60" />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-50 to-zinc-200" />
          ))}
        </div>

        <Header theme="light" disableNavigation={true} />

        {/* Error Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-md px-6 text-center">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <AlertCircle size={40} className="text-red-500" />
          </div>

          <h1 className="text-[24px] font-bold text-black mb-3">
            {t('tryOn.errors.processingFailed')}
          </h1>

          <p className="text-[15px] text-black/60 mb-8 leading-relaxed">
            {siteValue(processingError || t('errors.tryAgain'))}
          </p>

          <div className="flex flex-col gap-3 w-full max-w-[280px]">
            <button
              onClick={flow.retry}
              className="h-14 bg-black text-white text-[14px] font-bold uppercase tracking-[0.1em] hover:bg-black/90 transition-all flex items-center justify-center gap-3"
            >
              <RefreshCw size={18} />
              <span>{t('common.retry')}</span>
            </button>

            <button
              onClick={() => navigate(taskId ? '/explore' : `/try-on/${encodeURIComponent(productId ?? '')}/upload`)}
              className="h-14 bg-white border border-black/10 text-black text-[14px] font-medium hover:bg-black/[0.02] transition-all"
            >
              {t(taskId ? 'nav.explore' : 'tryOn.tryAnother')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Normal processing UI with ProgressScreen
  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-background flex flex-col items-center justify-center font-vazirmatn text-foreground" dir={siteDirection()}>

      <Header theme="light" disableNavigation={true} />

      {/* ProgressScreen replaces the ring + text + upload bar */}
      <ProgressScreen
        steps={STEPS}
        activeStepIndex={phase}
        tips={TIPS}
        bgImage={bgImage}
        isUploading={processingStatus === 'uploading'}
        uploadProgress={processingProgress}
      />

      {/* AUTH MODAL - Appears if user not logged in */}
      <AuthModal
        isOpen={isInitialized && !isLoggedIn && !!(file || taskId || result)}
        onClose={handleAuthClose}
        onSuccess={handleAuthSuccess}
      />

    </div>
  );
}
