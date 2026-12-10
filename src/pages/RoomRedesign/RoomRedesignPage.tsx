import { StudioMeasurement, recordStudioObservation } from '@/analytics/campaignMeasurement';
import { trackPostDesign } from '@/analytics/postDesign';
import { RefinementPrototypeShell } from '../Studio/dev/RefinementInvitePrototype';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { History, Loader2, Plus } from 'lucide-react';
import { useMemo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChipGroup } from './types';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { StudioResultView } from '../Studio/ResultPage';
import { ServicePackageDetails, canSearchService, canReviseService } from './components/ServicePackageDetails';
import { StudioDesignHistory } from './components/StudioDesignHistory';
import { SessionDiagnostics } from './components/SessionDiagnostics';
import { StudioImageExport } from './components/StudioImageExport';
import { StudioConversationDrawer } from './components/StudioConversationDrawer';
import { StudioDiscovery } from './components/StudioDiscovery';
import { useConversationStudioResult } from './hooks/useConversationStudioResult';
import { useRedesignChat } from './hooks/useRedesignChat';
import { useDesignDraft } from './hooks/useDesignDraft';
import { useMediaQuery } from './hooks/useMediaQuery';
import { StudioIntake } from './intake/StudioIntake';
import type { StudioSubmission } from './intake/StudioHomeIntake';
import { composeIntakeText } from './intake/composeIntakeText';
import type { HomaIntakePayload } from './intake/intakeTypes';
import { searchDraftProducts, type ExecutionPlan, type ProductDraftChange } from './services/redesignChatService';
import { toStudioDraftOption, withDraftCatalog } from './services/studioResultAdapter';
import type { StudioResultConversation } from '../Studio/result/viewState';
import { ProductDraftSummary } from './components/ProductDraftSummary';
import { buildDiscoveryReview } from './services/discoveryReview';
import { journeyFindings, journeyPending, journeySeen, markJourneySeen } from './services/resultJourney';
import { projectRoomLabel } from './services/projectIdentity';
import { previousWorkspacePlan } from './services/planChanges';
import './journey.css';
import './studio-conversation.css';

type Chat = ReturnType<typeof useRedesignChat>;

export function ConversationResult({ chat, plan, versionId, resultImage, originalImage, showOriginal = false, previousPlan = null, journeyStart = false, onToggleOriginal, onImageError, compact, chatOpen, setChatOpen, input, setInput, sendMessage, fresh, draftLoading, draftError, onReloadDraft, productDraft, initialRecoveryMode, onInitialRecovery, onCancelInitialRecovery, measurementVersion }: {
  chat: Chat; plan: ExecutionPlan | null; versionId: string; resultImage: string; originalImage: string | null;
  journeyStart?: boolean; showOriginal?: boolean; previousPlan?: ExecutionPlan | null;
  onToggleOriginal: (show: boolean) => void; onImageError: () => void; compact: boolean;
  chatOpen: boolean; setChatOpen: (open: boolean) => void; input: string; setInput: (value: string) => void;
  sendMessage: (approval?: ChipGroup['revisionApproval']) => void; fresh: () => void;
  productDraft?: StudioResultConversation['productDraft'];
  measurementVersion?: string;
  draftLoading?: boolean; draftError?: boolean; onReloadDraft?: () => void;
  initialRecoveryMode?: boolean; onInitialRecovery?: () => void; onCancelInitialRecovery?: () => void;
}) {
  const { t } = useTranslation();
  const { siteValue, siteText } = useSiteTranslation();
  const navigate = useNavigate();
  const measure = useMemo(() => chat.sessionId && measurementVersion ? {
    session: chat.sessionId, version: measurementVersion, campaign: !!chat.servicePackage,
  } : null, [chat.sessionId, measurementVersion, chat.servicePackage]);
  const imageVisible = useMemo(() => measure ? () => recordStudioObservation(measure, 'result') : undefined, [measure]);
  const productsVisible = useMemo(() => measure ? () => recordStudioObservation(measure, 'products') : undefined, [measure]);
  const viewingIndex = versionId === 'current' ? chat.versions.length - 1 : chat.versions.findIndex(version => version.version_id === versionId);
  const openChat = () => { setChatOpen(true); if (!compact) window.scrollTo({ top: 0, behavior: 'instant' }); };
  const state = useConversationStudioResult({ plan, previousPlan, sessionId: chat.sessionId, versionId, resultImage, originalImage,
    showOriginal, onToggleOriginal: show => { if (show && measure) trackPostDesign('before_after_compared', measure.session + '/' + measure.version); onToggleOriginal(show); }, onOpenChat: openChat,
    onChooseProduct: product => {
      if (chat.busy || !product.studioItemId || !product.studioProductId) return;
      openChat();
      void chat.sendTurn({ text: '', action: 'select_product', itemId: product.studioItemId, productId: product.studioProductId,
        variantId: product.variantId, placementId: product.studioPlacementId });
    } });
  const openSavedVersion = (id: string) => {
    trackPostDesign('version_view');
    chat.selectVersion(id);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.studio-result-hero')?.focus({ preventScroll: true }));
  };
  const roomLabel = projectRoomLabel(chat.projectRoom, plan);
  const title = roomLabel ? t('studioDecision.roomDesign', { room: t(roomLabel) }) : t('studioDecision.untitledDesign');
  const statusText = chat.status === 'rendering' ? t('redesignJourney.rendering') : chat.stage || t('redesignJourney.thinking');
  return <StudioMeasurement.Provider value={measure}><RefinementPrototypeShell><StudioResultView state={{ ...state, projectName: title }} journey={{ key: chat.sessionId || 'new', start: journeyStart, findings: journeyFindings(plan) }} conversation={{
    open: chatOpen, compact, onOpen: openChat, onClose: () => setChatOpen(false), onExit: () => navigate('/studio/projects'), busy: chat.busy,
    productDraft,
    projectStatus: <div className="studio-project-status" dir="auto">
      {chat.servicePackage && <ServicePackageDetails service={chat.servicePackage} onInitialRecovery={onInitialRecovery} />}
      {chat.busy && <div className="studio-conversation-status" dir="auto" role="status"><Loader2 size={16} className="studio-spinner" />{statusText}</div>}
      {chat.newVersionReady && !chat.busy && !chat.error && <div role="status"><Button variant="outline" onClick={() => openSavedVersion('current')}>{t('studioDecision.viewNewDesign')}</Button></div>}
      {chat.error && <div className="studio-flow-error" role="alert"><p>{siteValue(chat.error)}</p><Button variant="outline" disabled={chat.busy} onClick={() => void chat.retry()}>{t('redesignJourney.retry')}</Button></div>}
    </div>,
    conceptImage: plan?.concept_image_url,
    priceUnknown: !!plan?.unknown_cost_item_ids.length, onImageError, onResultVisible: imageVisible, onProductsVisible: productsVisible,
    printReview: buildDiscoveryReview(plan),
    onRefineProduct: async (product, text) => {
      if (!product.studioItemId || !product.studioProductId || chat.busy || !text.trim()) return false;
      openChat();
      return chat.sendTurn({ text, action: plan?.search_version ? 'review_product' : 'chat',
        itemId: product.studioItemId, productId: product.studioProductId, variantId: product.variantId,
        placementId: product.studioPlacementId, reviewKind: 'verify_specification' });
    },
    onPreview: product => {
      if (product.studioItemId && product.studioProductId && !chat.busy) { openChat(); void chat.sendTurn({ text: '', action: 'preview_product', itemId: product.studioItemId, productId: product.studioProductId, variantId: product.variantId, placementId: product.studioPlacementId }); }
    },
    panel: <StudioConversationDrawer open={chatOpen} onOpenChange={setChatOpen} compact={compact}
      error={chat.error ? siteValue(chat.error) : draftError ? t('studioChat.draftSaveError', 'پیش‌نویس هنوز ذخیره نشده است.') : null}
      onRetry={() => { if (!chat.error && draftError) onReloadDraft?.(); else void chat.retry(); }}
      summary={initialRecoveryMode ? <div className="studio-product-draft-notice">
        <p>{t('studioDecision.initialRecoveryNotice')}</p>
        <Button type="button" variant="ghost" onClick={onCancelInitialRecovery}>{t('studioDecision.cancelInitialRecovery')}</Button>
      </div> : productDraft?.drawerSummary}
      guidance versionNumber={viewingIndex >= 0 ? viewingIndex + 1 : undefined}
      applyLabel={initialRecoveryMode ? t('studioDecision.applyInitialRecovery') : productDraft ? t('studioDecision.applyChanges') : undefined}
      submitBlocked={productDraft?.disabled || (chat.servicePackage && !initialRecoveryMode && !canReviseService(chat.servicePackage))} draftLoading={draftLoading}
      notice={chat.newVersionReady && !chat.busy && !chat.error ? t('studioDecision.viewNewDesign') : undefined}
      onViewNew={() => { setChatOpen(false); openSavedVersion('current'); }}
      messages={chat.messages} chipGroups={chat.chipGroups}
      onSelectChip={(group, id) => {
        const approval = chat.chipGroups.find(item => item.id === group)?.revisionApproval;
        if (approval) sendMessage(approval);
        else chat.selectChip(group, id);
      }}
      busy={chat.busy} failed={!!chat.error} statusText={statusText} value={input} onChange={setInput} onSend={sendMessage} />,
    history: <StudioDesignHistory versions={chat.versions} viewedIndex={viewingIndex}
      readyId={chat.newVersionReady ? chat.readyId : undefined} onSelect={openSavedVersion} />,
    toolbar: <>
      <nav className="studio-result-session-tools" aria-label={t('studioChat.archive')}>
        {import.meta.env.DEV && import.meta.env.MODE === 'studio-local' && <Link to="/studio/compare" className="studio-text-button">{siteText('مقایسهٔ A/B')}</Link>}
        <Link to="/studio/projects" className="studio-text-button"><History size={16} />{t('studioChat.archive')}</Link>
        <button type="button" className="studio-text-button" disabled={chat.status === 'creating'} onClick={fresh}><Plus size={16} />{t('studioChat.new')}</button>
      </nav>
    </>,
    status: <>
      {chat.conceptPreview && (chat.busy || chat.error) && <figure><img src={chat.conceptPreview} alt={t("studio.result.v2.concept", "کانسپت اولیه")} style={{ maxWidth: "100%", height: "auto" }} /><figcaption>{t("studio.result.v2.concept", "کانسپت اولیه")}</figcaption></figure>}

    </>,
    details: null,
    afterReport: <>{!plan && <p className="studio-empty-state">{t(chat.versions.length ? 'redesignJourney.legacy' : 'studioChat.noPlan')}</p>}
            {chat.sessionId && import.meta.env.MODE === 'studio-local' && <StudioImageExport key={`export-${chat.sessionId}`} sessionId={chat.sessionId} busy={chat.busy} />}
            {chat.sessionId && import.meta.env.DEV && import.meta.env.MODE === 'studio-local' && <SessionDiagnostics key={chat.sessionId} sessionId={chat.sessionId} busy={chat.busy} />}</>,
  }} /></RefinementPrototypeShell></StudioMeasurement.Provider>;
}

export function RoomRedesignPage({ initialIntake = null, onInitialProgress }: {
  initialIntake?: HomaIntakePayload | null;
  onInitialProgress?: (state: StudioSubmission) => void;
} = {}) {
  const { sessionId: path } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [query] = useSearchParams();
  const chat = useRedesignChat(path, query.get('service_purchase') || undefined);
  const compact = useMediaQuery('(max-width: 1199px)');
  const [intake, setIntake] = useState<HomaIntakePayload | null>(initialIntake);
  const [input, setInput] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [recoverySession, setRecoverySession] = useState<string | null>(null);
  const [reviewActive, setReviewActive] = useState(false);
  const [reviewDismissed, setReviewDismissed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [journeyStart, setJourneyStart] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const refreshedVersion = useRef<string | null>(null);
  const seeded = useRef(false);
  const intakeSession = useRef<string | null>(null);
  const resultContainer = useRef<HTMLDivElement>(null);
  const selected = chat.selectedVersion;
  const historical = !!selected && chat.viewedId !== 'current' && chat.viewedId !== 'original';
  const report = historical ? selected : chat.versions[chat.versions.length - 1];
  const basePlan = historical || chat.usesPublishedVersions ? report?.execution || null : chat.currentExecution || report?.execution || null;
  const previousPlan = historical ? null : previousWorkspacePlan(basePlan, chat.versions);
  const workspaceId = historical ? selected.version_id : 'current';
  const localPhoto = (!path || intakeSession.current === path) && chat.turnAccepted ? intake?.image.dataUrl : null;
  const original = chat.originalImage || localPhoto || null;
  const draft = useDesignDraft(chat.sessionId, chat.usesPublishedVersions ? report?.version_id ?? null : null);
  const { enabled: draftEnabled, ready: draftReady, value: draftText, change: changeDraft, persist: persistDraft, reload: reloadDraft, error: draftError } = draft;
  const plan = useMemo(() => withDraftCatalog(basePlan, draft.productData), [basePlan, draft.productData]);
  const [submittingProducts, setSubmittingProducts] = useState(false);
  useEffect(() => {
    if (!intake || !chat.sessionId || !chat.turnAccepted) return;
    if (!path) intakeSession.current = chat.sessionId;
    trackPostDesign('project_started', chat.sessionId);
    trackPostDesign('photo_accepted', chat.sessionId);
    if (intake.prefsUpdate?.style?.length) trackPostDesign('style_selected', chat.sessionId);
    if (intake.userNote?.trim() || intake.goals.length) trackPostDesign('brief_submitted', chat.sessionId);
    if (intake.prefsUpdate?.budget_ceiling != null) trackPostDesign('budget_submitted', chat.sessionId);
  }, [intake, chat.sessionId, chat.turnAccepted, path]);
  const chatWasBusy = useRef(false);
  useEffect(() => {
    if (chatWasBusy.current && !chat.busy && draftEnabled) void reloadDraft();
    chatWasBusy.current = chat.busy;
  }, [chat.busy, draftEnabled, reloadDraft]);

  const campaignRevisionClosed = !!chat.servicePackage && !canReviseService(chat.servicePackage);
  const grant = chat.servicePackage?.initial_recovery;
  const initialRecoveryMode = !!(grant && recoverySession === chat.sessionId && grant.base_version_id === report?.version_id);
  const beginInitialRecovery = () => {
    if (!grant || !chat.sessionId || chat.busy) return;
    if (report?.version_id !== grant.base_version_id) chat.selectVersion(grant.base_version_id);
    setRecoverySession(chat.sessionId);
    setChatOpen(true);
  };
  const renderProductsOnly = () => {
      if (campaignRevisionClosed || !draftReady || !draft.productChanges.length || chat.busy || submittingDraft.current || !report) return;
      submittingDraft.current = true;
      setSubmittingProducts(true);
      void (async () => {
        try {
          const revision = await persistDraft();
          if (revision != null) await chat.sendTurn({
            action: 'render_product_draft', text: '', draftRevision: revision, baseVersionId: report.version_id,
          });
        } finally {
          submittingDraft.current = false;
          setSubmittingProducts(false);
        }
      })();
  };
  const changeSummary = (changesOnly: boolean) => <ProductDraftSummary changesOnly={changesOnly} draft={draft} renderBusy={chat.busy || submittingProducts} blocked={campaignRevisionClosed}
      serviceNotice={chat.servicePackage ? t('studioDecision.revisionCharge', 'این درخواست فقط پس از ساخت موفق طرح از سهمیه اصلاح کم می‌شود.') : undefined}
      onRenderProductsOnly={renderProductsOnly} onRender={() => {
        if (draftText.trim()) { setChatOpen(true); sendMessage(); }
        else renderProductsOnly();
      }} />;
  const productDraft: StudioResultConversation['productDraft'] = draftEnabled ? {
    disabled: !draftReady || draft.conflict || draft.saving,
    summary: changeSummary(false),
    drawerSummary: changeSummary(true),
    imageNotice: draft.productChanges.length > 0
      ? <p className="studio-product-draft-notice" dir="auto" role="status">{t('studioProductDraft.baseImage')}</p> : null,
    onChoose: async product => {
      if (!product.draftElementId || !draft.productData?.editable_item_ids?.includes(product.draftElementId) ||
        !product.studioProductId || product.catalogAvailable === false) return false;
      const element_id = product.draftElementId;
      const saved = await draft.updateProducts(previous => [
        ...previous.filter(change => change.action === 'keep' || change.element_id !== element_id),
        { action: 'replace', element_id, product_id: product.studioProductId, variant_id: product.variantId ?? null },
      ]) != null;
      if (saved) trackPostDesign('product_select');
      return saved;
    },
    row: elementId => {
      if (!draft.productData?.editable_item_ids?.includes(elementId)) return undefined;
      const line = basePlan?.purchases.find(item => item.item_id === elementId);
      if (!line || !report || !chat.sessionId) return undefined;
      const change = draft.productChanges.find(value => value.action !== 'keep' && value.element_id === elementId);
      const keeps = draft.productData.keepable_items?.filter(item => item.related_item_ids?.includes(elementId)).map(item => {
        const kept = draft.productChanges.some(value => value.action === 'keep' && value.element_id === item.element_id);
        return { id: item.element_id, name: item.name, kept, toggle: () => {
          const replacesPending = draft.productChanges.some(value => value.action !== 'keep' && item.related_item_ids?.includes(value.element_id));
          if (!kept && replacesPending && !window.confirm(t('studioDecision.replaceKeepConfirm', { name: item.name }))) return;
          void draft.updateProducts(previous => {
            const remaining = previous.filter(value => value.action === 'keep'
              ? value.element_id !== item.element_id : kept || !item.related_item_ids?.includes(value.element_id));
            return kept ? remaining : [...remaining, { action: 'keep', element_id: item.element_id }];
          });
        } };
      });
      const replaceChange = (next?: ProductDraftChange) => void draft.updateProducts(previous => {
        const remaining = previous.filter(value => value.action === 'keep' || value.element_id !== elementId);
        return next ? [...remaining, next] : remaining;
      });
      return {
        action: change?.action === 'replace' || change?.action === 'remove' ? change.action : undefined,
        selectedName: change?.product?.name,
        keeps,
        selectedUnavailable: change?.product?.catalog?.available === false,
        disabled: draft.conflict,
        searchNotice: chat.servicePackage ? t('studioDecision.searchCharge', 'جست‌وجو فقط وقتی گزینه معتبر تازه پیدا کند از سهمیه کم می‌شود.') : undefined,
        onRemove: () => replaceChange({ action: 'remove', element_id: elementId }),
        onRestore: () => replaceChange(),
        onSearch: async text => {
          trackPostDesign('alternative_request');
          if (chat.servicePackage && !canSearchService(chat.servicePackage)) {
            return { products: [], message: t('studioDecision.serviceSearchClosed', 'جست‌وجو در دسترس نیست. از بخش حقوق بسته با پشتیبانی تماس بگیر.') };
          }
          const { success, data, error } = await searchDraftProducts(chat.sessionId!, report.version_id, elementId, text);
          if (chat.servicePackage) void chat.refreshServicePackage();
          if (!success || !data) return error ? { products: [], message: error } : null;
          return {
            products: data.products.map(product => toStudioDraftOption(product, line)),
            message: data.status === 'clarification' ? t(`studioProductDraft.${data.reason}`)
              : data.status === 'no_result' ? t('studioProductDraft.noMatch') : undefined,
          };
        },
      };
    },
  } : undefined;
  const submittingDraft = useRef(false);
  useEffect(() => {
    if (!chat.hydrating && !reviewDismissed && ((!chat.versions.length && (chat.busy || chat.currentExecution || chat.error)) || (chat.busy && report?.image_pending && !journeySeen(chat.sessionId || 'new')))) setReviewActive(true);
  }, [chat.hydrating, chat.busy, chat.currentExecution, chat.error, chat.versions.length, reviewDismissed, report?.image_pending, chat.sessionId]);
  useEffect(() => setImageFailed(false), [selected?.image_url, original]);
  useEffect(() => {
    if (!reviewDismissed) return;
    const title = resultContainer.current?.querySelector<HTMLElement>('h1');
    title?.setAttribute('tabindex', '-1');
    title?.focus({ preventScroll: true });
  }, [reviewDismissed]);
  const awaitingAcceptance = !!onInitialProgress && !chat.turnAccepted;
  useEffect(() => {
    if (chat.sessionId && !path && !awaitingAcceptance) navigate(`/studio/chat/${chat.sessionId}`, { replace: true });
  }, [chat.sessionId, path, navigate, awaitingAcceptance]);
  useEffect(() => {
    onInitialProgress?.({ accepted: chat.turnAccepted, busy: chat.busy || !chat.error, error: chat.error, retry: chat.retry });
  }, [onInitialProgress, chat.turnAccepted, chat.busy, chat.error, chat.retry]);
  useEffect(() => {
    if (!intake || seeded.current || path) return;
    const timer = setTimeout(() => {
      seeded.current = true;
      void chat.sendTurn({ text: composeIntakeText(intake), images: [intake.image.dataUrl], prefsUpdate: intake.prefsUpdate, imageOutputMode: intake.imageOutputMode });
    }, 0);
    return () => clearTimeout(timer);
  }, [intake, path, chat.sendTurn]);
  const previousPath = useRef(path);
  useEffect(() => {
    if (previousPath.current && previousPath.current !== path) { setInput(''); setChatOpen(false); setReviewActive(false); setReviewDismissed(false); setJourneyStart(false); setShowOriginal(false); refreshedVersion.current = null; }
    previousPath.current = path;
  }, [path]);
  const fresh = () => { setJourneyStart(false); setIntake(null); seeded.current = false; setInput(''); setChatOpen(false); setReviewActive(false); setReviewDismissed(false); navigate('/studio'); };
  const sendMessage = (approval?: ChipGroup['revisionApproval']) => {
    if (draftEnabled) {
      if ((!draftText.trim() && !approval) || chat.busy || submittingDraft.current || !report) return;
      if (approval && approval.versionId !== report.version_id) {
        chat.selectVersion(approval.versionId);
        return;
      }
      submittingDraft.current = true;
      void (async () => {
        try {
          const draftRevision = await persistDraft(draftText);
          if (draftRevision == null) return;
          await chat.sendTurn({
            action: 'revise_design_draft', text: approval ? '' : draftText.trim(),
            draftRevision, baseVersionId: report.version_id, revisionApproval: approval?.id,
            initialRecoveryId: approval ? approval.initialRecoveryId : initialRecoveryMode ? grant?.id : undefined,
          });
          await reloadDraft();
        } finally {
          submittingDraft.current = false;
        }
      })();
      return;
    }
    const draft = input.trim();
    if (!draft || chat.busy) return;
    setInput('');
    void chat.sendTurn({ text: draft }).then(accepted => { if (!accepted) setInput(current => current || draft); });
  };
  if (awaitingAcceptance) return null;
  if (chat.hydrating || chat.unavailable || (path && chat.sessionId && chat.sessionId !== path)) return <div className="studio-result-page" dir={i18n.dir()}><Header /><main className="studio-archive-page"><div className="studio-page-state" role={chat.unavailable ? 'alert' : 'status'}>
    {chat.unavailable ? <><h1>{t('studioChat.unavailableTitle')}</h1><p>{t('redesignJourney.unavailable')}</p><Button asChild><Link to="/studio/projects">{t('studioChat.archive')}</Link></Button></> : <><Loader2 className="studio-spinner" /><p>{t('studioChat.loading')}</p></>}
  </div></main></div>;
  if (!path && !intake) return <StudioIntake onStartAnalysis={payload => { setIntake(payload); setReviewActive(true); setReviewDismissed(false); }} />;
  const starting = !!intake && !seeded.current && !chat.versions.length && !plan && !chat.error;
  const discovering = !reviewDismissed && (starting || reviewActive || (!!chat.sessionId && journeyPending(chat.sessionId)) || (!chat.versions.length && (chat.busy || !!plan || !!chat.error)));
  if (discovering) return <StudioDiscovery key={chat.sessionId || path || 'new'} plan={plan} analysisPreview={chat.analysisPreview} conceptImage={chat.conceptPreview} originalImage={original}
    sessionId={chat.sessionId} busy={chat.busy || starting} error={chat.error} autoRevealImage={!report?.image_pending && report?.image_status !== 'failed' && report?.image_status !== 'exported' && report?.image_url !== original ? report?.image_url : null} resultAvailable={!!report?.image_url && !report.image_pending} stage={chat.stage} stageKey={chat.status === 'rendering' ? 'render' : chat.stageKey}
    onRetry={() => void chat.retry()} onNew={fresh} onDiscuss={() => setChatOpen(true)}
    onComplete={automatic => {
      const showReveal = automatic && !(import.meta.env.DEV && import.meta.env.MODE === 'studio-photo-first');
      if (!showReveal && chat.sessionId) markJourneySeen(chat.sessionId);
      setJourneyStart(!!showReveal);
      setReviewDismissed(true);
      setReviewActive(false);
      setChatOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }}
    tools={chat.sessionId && import.meta.env.MODE === 'studio-local' ? <StudioImageExport key={chat.sessionId} sessionId={chat.sessionId} busy={chat.busy} /> : undefined}
    panel={<StudioConversationDrawer open={chatOpen} onOpenChange={setChatOpen} compact
      messages={chat.messages} chipGroups={chat.chipGroups} onSelectChip={chat.selectChip}
      busy={chat.busy} failed={!!chat.error} statusText={chat.stage || t(chat.status === 'rendering' ? 'redesignJourney.rendering' : 'redesignJourney.thinking')}
      value={input} onChange={setInput} onSend={sendMessage} />} />;
  return <>
    <div ref={resultContainer} className={reviewDismissed ? 'studio-result-arrival' : undefined}><ConversationResult key={`${chat.sessionId || path || 'new'}:${workspaceId}:${report?.version_id || ''}`} chat={chat} plan={plan}
      versionId={workspaceId} journeyStart={journeyStart} previousPlan={previousPlan} showOriginal={showOriginal} resultImage={(report?.image_pending ? [...chat.versions].reverse().find(version => !version.image_pending && version.image_url)?.image_url : report?.image_url) || original || ''} originalImage={original}
      onToggleOriginal={setShowOriginal}
      onImageError={() => {
        setImageFailed(true);
        if (selected && refreshedVersion.current !== selected.version_id) { refreshedVersion.current = selected.version_id; chat.selectVersion(selected.version_id); }
      }} compact={compact} chatOpen={chatOpen} setChatOpen={setChatOpen} input={draftEnabled ? draftText : input} setInput={draftEnabled ? changeDraft : setInput} sendMessage={sendMessage} fresh={fresh}
      productDraft={productDraft} draftLoading={draftEnabled && !draftReady} draftError={draftError} onReloadDraft={() => void reloadDraft()}
      measurementVersion={chat.usesPublishedVersions && report?.image_url && !report.image_pending &&
        report.image_status !== 'failed' && report.image_url !== original ? report.version_id : undefined}
      initialRecoveryMode={initialRecoveryMode} onInitialRecovery={beginInitialRecovery} onCancelInitialRecovery={() => setRecoverySession(null)} /></div>
    {imageFailed && <div className="studio-conversation-media-error" role="alert"><p>{t('redesignJourney.imageUnavailable')}</p><Button variant="outline" onClick={() => { setImageFailed(false); chat.selectVersion(chat.viewedId); }}>{t('redesignJourney.reloadImage')}</Button></div>}
  </>;
}

export default RoomRedesignPage;
