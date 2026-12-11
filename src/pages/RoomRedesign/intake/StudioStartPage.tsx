import { ProcessingPreview } from '@/components/studio/loading/StudioProcessing';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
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
import { apiGet } from '@/utils/apiClient';
import { BEDROOM_EDIT_CODE } from '@/analytics/campaignMeasurement';
import { campaignOrderLink, isCampaignRoom, loadCampaignOffer, waitlistLink, type CampaignOrder } from '@/services/campaignAdmission';
import { StudioAdmission } from './StudioAdmission';

const StudioPaymentDemo = import.meta.env.DEV ? lazy(() => import('./StudioPaymentDemo')) : null;
type StudioAccess = {
  can_start: boolean;
  admission_required?: boolean;
  room_type?: 'bedroom';
  order?: CampaignOrder;
};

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
  const purchaseId = params.get('service_purchase');
  const [policyActive, setPolicyActive] = useState<boolean>();
  const [access, setAccess] = useState<{ key: string; data?: StudioAccess }>();
  const accessKey = `${user?.id ?? ''}/${purchaseId ?? ''}`;
  const checked = access?.key === accessKey ? access : undefined;
  const bedroomPackage = checked?.data?.room_type === 'bedroom' && checked.data.can_start;
  const draftScope = bedroomPackage && checked?.data?.order ? checked.data.order.purchase_id : undefined;
  const homeFlow = bedroomPackage || (!host && !(import.meta.env.DEV && import.meta.env.MODE === 'studio-local'));
  const editorial = homeFlow && import.meta.env.DEV && import.meta.env.MODE === 'studio-photo-first';
  useEffect(() => {
    if (!isInitialized || sessionId || creditPage || purchaseId) return;
    const request = new AbortController();
    void loadCampaignOffer(request.signal).then(result => {
      if (!request.signal.aborted) setPolicyActive(!!result.data?.admission_active);
    });
    return () => request.abort();
  }, [isInitialized, sessionId, creditPage, purchaseId]);
  useEffect(() => {
    if (!isInitialized || !isLoggedIn || sessionId || creditPage || (!policyActive && !purchaseId)) return;
    const request = new AbortController();
    const query = purchaseId ? '?service_purchase=' + encodeURIComponent(purchaseId) : '';
    void apiGet<StudioAccess>('/recommendations/chat/start-credit/' + query, undefined, { signal: request.signal })
      .then(result => {
        if (!request.signal.aborted) setAccess({ key: accessKey, data: result.success ? result.data : undefined });
      });
    return () => request.abort();
  }, [isInitialized, isLoggedIn, sessionId, creditPage, policyActive, purchaseId, accessKey]);
  const handleProgress = useCallback((progress: StudioSubmission) => {
    setSubmission(progress);
    if ((editorial || draftScope) && progress.accepted) void clearStudioDraft(draftScope);
  }, [editorial, draftScope]);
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
    const campaignPayment = params.get('plan') === BEDROOM_EDIT_CODE || params.get('paymentGateway') === 'zibal';
    return isLoggedIn ? page : <ProtectedRoute fallback="modal" authPresentation={campaignPayment ? 'editorial' : undefined}>
      {page}
    </ProtectedRoute>;
  }
  if (!sessionId && !confirmed) {
    if (purchaseId && !isLoggedIn) return <ProtectedRoute fallback="modal" authPresentation="editorial"><></></ProtectedRoute>;
    if (isInitialized === false || (isInitialized && !purchaseId && policyActive === undefined)) {
      return <main className="studio-admission" role="status">{copy('در حال بررسی دسترسی استودیو…')}</main>;
    }
    if (policyActive || purchaseId) {
      if (isLoggedIn && !checked) return <main className="studio-admission" role="status">{copy('در حال بررسی دسترسی استودیو…')}</main>;
      const currentOrder = checked?.data?.order;
      if (currentOrder && (currentOrder.session_id || currentOrder.state !== 'paid' || !purchaseId)) {
        return <Navigate to={campaignOrderLink(currentOrder)} replace />;
      }
      if (!isLoggedIn || !checked?.data || checked.data.admission_required || (purchaseId && !checked.data.can_start)) {
        const room = params.get('room');
        if (!purchaseId && isCampaignRoom(room) && room !== 'bedroom') {
          return <Navigate to={waitlistLink(room)} replace />;
        }
        return <>
          <StudioAdmission signIn={!isLoggedIn ? () => setWelcomeLogin(true) : undefined}
            unavailable={isLoggedIn && (!checked?.data || !!purchaseId)} />
          <AuthModal editorial isOpen={welcomeLogin && !isLoggedIn} onClose={() => setWelcomeLogin(false)}
            onSuccess={(account, tokens) => { login(account, tokens); setWelcomeLogin(false); }} />
        </>;
      }
    }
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
    <StudioIntake key={draftScope || (host ? 'host' : 'home')} host={host} homeFlow={homeFlow} editorial={editorial} accountId={user?.id}
      draftScope={draftScope} bedroomPackage={bedroomPackage}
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
