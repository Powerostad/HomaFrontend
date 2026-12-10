import { ProcessingPreview } from '@/components/studio/loading/StudioProcessing';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { useAuth } from '@/context/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { StudioIntake } from './StudioIntake';
import { StudioCreditPurchase } from './StudioCreditPurchase';
import { StudioIntroduction } from './StudioIntroduction';
import { StudioWelcome } from './StudioWelcome';
import type { StudioSubmission } from './StudioHomeIntake';
import { clearStudioDraft } from './studioDraft';
import { RoomRedesignPage } from '../RoomRedesignPage';
import type { HomaIntakePayload } from './intakeTypes';

const StudioPaymentDemo = import.meta.env.DEV ? lazy(() => import('./StudioPaymentDemo')) : null;

/** The draft stays mounted behind sign-in; no session/model before confirmation. */
export function StudioStartPage({ host = false }: { host?: boolean }) {
  const { siteText: copy } = useSiteTranslation();
  const { isLoggedIn, isInitialized, user, login } = useAuth();
  const { sessionId } = useParams();
  const [params] = useSearchParams();
  const [welcomeLogin, setWelcomeLogin] = useState(false);
  const [pending, setPending] = useState<HomaIntakePayload | null>(null);
  const [confirmed, setConfirmed] = useState<HomaIntakePayload | null>(null);
  const [submission, setSubmission] = useState<StudioSubmission | null>(null);
  const [signedInFromIntake, setSignedInFromIntake] = useState(false);
  const creditPage = !host && !sessionId && (params.get('view') === 'credits' || params.has('creditPurchase'));
  const homeFlow = !host && !(import.meta.env.DEV && import.meta.env.MODE === 'studio-local');
  const editorial = homeFlow && import.meta.env.DEV && import.meta.env.MODE === 'studio-photo-first';
  const handleProgress = useCallback((progress: StudioSubmission) => {
    setSubmission(progress);
    if (editorial && progress.accepted) void clearStudioDraft();
  }, [editorial]);
  // The chat now owns the intake; returning to /studio must open a fresh draft.
  useEffect(() => {
    if (sessionId) {
      setConfirmed(null);
      setSubmission(null);
      setSignedInFromIntake(false);
    }
  }, [sessionId]);
  // Keep this same component boundary during /studio → /studio/chat/:id.
  // Remounting the chat at session creation aborts its first live command.
  if (sessionId && !isLoggedIn) return <ProtectedRoute fallback="modal" authPresentation="editorial"><></></ProtectedRoute>;
  if (StudioPaymentDemo && !host && params.get('creditDemo') === '1' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
    return <Suspense><StudioPaymentDemo /></Suspense>;
  }
  if (creditPage) {
    const page = <StudioCreditPurchase fullPage requiresSignIn={!isLoggedIn} />;
    return isLoggedIn ? page : <ProtectedRoute fallback="modal">{page}</ProtectedRoute>;
  }
  const showIntake = !sessionId && !(confirmed && isLoggedIn && (!homeFlow || submission?.accepted));
  const view = params.get('view');
  if (editorial && showIntake && view === 'loading') return <ProcessingPreview />;
  if (editorial && showIntake && (view === 'sample' || (!view && !params.has('room')))) {
    return <>
      <StudioWelcome signedIn={isLoggedIn} sample={view === 'sample'} signIn={() => setWelcomeLogin(true)} />
      <AuthModal editorial isOpen={welcomeLogin && !isLoggedIn} onClose={() => setWelcomeLogin(false)}
        onSuccess={(account, tokens) => { login(account, tokens); setWelcomeLogin(false); }} />
    </>;
  }
  return <>
    {(confirmed || sessionId) && isLoggedIn && <RoomRedesignPage initialIntake={confirmed}
      {...(homeFlow && confirmed && !sessionId ? { onInitialProgress: handleProgress } : {})} />}
    {showIntake && <>
    {import.meta.env.DEV && import.meta.env.MODE === 'studio-local' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) &&
    <div className="px-6 py-3 text-end text-xs text-content-secondary"><Link className="underline underline-offset-4" to="/studio/catalogue">{copy('مدیریت کاتالوگ')}</Link></div>}
    <StudioIntake key={host ? 'host' : 'home'} host={host} homeFlow={homeFlow} editorial={editorial} accountId={user?.id}
      requiresSignIn={!isLoggedIn} showCreditPurchase={!host && isLoggedIn}
      submission={submission} submitting={!!confirmed && (!submission || submission.busy)} onEditSubmission={() => { setConfirmed(null); setSubmission(null); }}
      introduction={!host && !editorial && isInitialized && <StudioIntroduction key={user?.id ?? 'guest'} accountId={user?.id}
        autoOpen={!signedInFromIntake && !params.has('creditPurchase') && params.get('view') !== 'design'} />}
      onStartAnalysis={payload => isLoggedIn ? setConfirmed(payload) : setPending(payload)} />
    <AuthModal editorial={editorial} resumeDesign isOpen={!!pending && !isLoggedIn} onClose={() => setPending(null)}
      onSuccess={(user, tokens) => {
        login(user, tokens);
        setSignedInFromIntake(true);
        if (!homeFlow) setConfirmed(pending);
        setPending(null);
      }} />
    </>}
  </>;
}
