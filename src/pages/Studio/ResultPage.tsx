import { trackPostDesign } from '@/analytics/postDesign';
import { trackStudioResultAction } from '@/analytics/events';
import { Header } from '@/components/Header';
import { InlineFeedbackWidget } from '@/components/InlineFeedbackWidget';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { toLocalizedDigits } from '@/utils/formatters';
import { Bookmark, ChevronDown, Download as DownloadIcon, Loader2, MessageSquare, Share2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StudioProductSheet } from './result/StudioProductSheet';
import { CollectionSummary } from './result/CollectionSummary';
import { ActionRecommendationCard } from './result/ActionRecommendationCard';
import { CompletionChecklist } from './result/CompletionChecklist';
import type { DiagnosisAction } from './result/DiagnosisActionCard';
import { DownloadReadyModal } from './result/DownloadReadyModal';
import { ExitDecisionModal } from './result/ExitDecisionModal';
import { FullscreenOverlay } from './result/FullscreenOverlay';
import { DesktopHeroPanel, HeroImageStage, MobileHeroSection } from './result/HeroImagePanel';
import { ImpactProgressCard } from './result/ImpactProgressCard';
import { InvoiceSummary } from './result/InvoiceSummary';
import { SpatialDiagnosis } from './result/SpatialDiagnosis';
import { StudioPrintReport } from './result/StudioPrintReport';
import './result/studio-result.css';
import './result/studio-workspace.css';
import './result/studio-product-layout.css';
import { TierSection } from './result/TierSection';
import type { CompletionChecklistItem } from './result/types';
import { useSimpleTranslation } from './result/types';
import { UnifiedConsultationCTA } from './result/UnifiedConsultationCTA';
import { useStudioResult } from './result/useStudioResult';
import type { StudioResultConversation, StudioResultViewState } from './result/viewState';

import { journeySeen, markJourneySeen, type JourneyFinding } from '../RoomRedesign/services/resultJourney';
import { AnalysisGuide, ResultReveal } from './result/IntegratedResultJourney';
import './result/v9-polished.css';

type Phase = 'analysis' | 'recommendations' | 'basket';

const FONT = 'var(--font-family-vazirmatn)';

export function StudioResultPage() {
  const state = useStudioResult();
  return <StudioResultView state={state} />;
}

export function StudioResultView({ state, conversation, journey, onJourneyPhaseChange, preview }: {
  state: StudioResultViewState;
  conversation?: StudioResultConversation;
  journey?: { key: string; start: boolean; findings: JourneyFinding[] };
  onJourneyPhaseChange?: (phase: 'reveal' | 'guide' | 'recommendations') => void;
  preview?: { brief: string; analysis: ReactNode; sourcingNote: string; priceNote: string };
}) {
  const { siteValue, siteDirection, siteText } = useSiteTranslation();
  const { t } = useSimpleTranslation();
  const [activePhase, setActivePhase] = useState<Phase>('recommendations');
  const [linkCopyFailed, setLinkCopyFailed] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [journeyPhase, setJourneyPhase] = useState<'reveal' | 'guide' | 'recommendations'>(() =>
    journey?.start && !journeySeen(journey.key) && !state.analysisOnly && state.originalImage ? 'reveal' : 'recommendations');
  const revealing = journeyPhase === 'reveal';
  const [guideRequested, setGuideRequested] = useState(false);
  useEffect(() => { onJourneyPhaseChange?.(revealing ? 'reveal' : guideRequested || journeyPhase === 'guide' ? 'guide' : 'recommendations'); }, [revealing, guideRequested, journeyPhase, onJourneyPhaseChange]);
  useEffect(() => { if (revealing && journey) markJourneySeen(journey.key); }, [revealing, journey]);

  const basketSectionRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLElement>(null);
  const Workspace = preview ? 'div' : 'main';
  const ProjectHeading = preview ? 'h3' : 'h1';

  const hasConversation = !!conversation;
  const onProductsVisible = conversation?.onProductsVisible;
  useEffect(() => {
    const products = document.getElementById('section-products');
    if (!onProductsVisible || activePhase !== 'recommendations' || !products || !state.categoryGroups.length ||
      typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRect.height > 0) && !document.hidden) {
        onProductsVisible();
        observer.disconnect();
      }
    });
    observer.observe(products);
    return () => observer.disconnect();
  }, [activePhase, onProductsVisible, state.categoryGroups.length]);
  const diagnosisActions = useMemo<DiagnosisAction[]>(
    () => state.categoryGroups.filter(group => !hasConversation || group.recommendationReasonFa || group.designRationaleFa).map((group) => ({
      id: group.itemId,
      status: group.impactLevel === 'high'
        ? 'critical'
        : group.impactLevel === 'medium'
          ? 'warning'
          : 'good',
      title: group.categoryDisplay,
      diagnosis: group.recommendationReasonFa || !hasConversation && t('studio.result.v2.diagnosis.defaultProblem', 'این بخش از فضا به توجه بیشتری نیاز دارد.') || '',
      solution: group.designRationaleFa || !hasConversation && t('studio.result.v2.diagnosis.defaultSolution', 'یک تغییر هماهنگ با سبک و مقیاس فضا.') || '',
      ctaText: t('studio.result.v2.card.viewRecommendation', 'مشاهده پیشنهاد'),
      linkedItemId: group.itemId,
      harmonyImpact: group.impactLevel === 'high' ? 80 : group.impactLevel === 'medium' ? 50 : 30,
      iconType: 'default',
      placements: group.placements,
      impactKnown: group.impactKnown,
    })),
    [state.categoryGroups, hasConversation, t],
  );

  const tierStepOffsets: number[] = [];
  let runningStep = 0;
  const productTierGroups = state.tierGroups.map(group => ({ ...group, items: group.items.filter(item => item.actionStatus === 'available' || (item.draftElementId && conversation?.productDraft?.row(item.draftElementId))) })).filter(group => group.items.length > 0);
  const layoutItems = state.categoryGroups.filter(group => group.actionKind === 'layout');
  const serviceItems = state.categoryGroups.filter(group => group.actionStatus === 'architectural' && group.actionKind !== 'layout');
  const photoFirst = !!journey && !!conversation && !preview && import.meta.env.DEV && import.meta.env.MODE === 'studio-photo-first';
  const documentedChanges = journey?.findings.filter(finding => finding.kind !== 'keep' && finding.recommendation) ?? [];
  const nextSteps = photoFirst ? (documentedChanges.length ? documentedChanges : (conversation?.printReview?.findings ?? [])
    .filter(finding => finding.suggestion)
    .map(finding => ({ id: finding.id, title: '', recommendation: finding.suggestion, reason: finding.observation }))).slice(0, 3) : [];
  for (const { items } of productTierGroups) {
    tierStepOffsets.push(runningStep);
    runningStep += items.length;
  }

  const purchasableCount = state.categoryGroups.filter(
    (group) => group.actionStatus === 'available' && group.products.length > 0,
  ).length;

  const checklistItems: CompletionChecklistItem[] = state.completionChecklistItems.filter(group => group.actionStatus === 'custom_order').map((group) => ({
    id: group.itemId,
    name: group.categoryDisplay,
    category: group.category,
    imageUrl: group.products[0]?.image || '',
    aiReasoning: group.recommendationReasonFa || group.designRationaleFa,
    webSearchQuery: group.webSearchQuery, specifications: group.sourcingSpecs,
  }));

  const handlePhaseClick = useCallback((phase: Phase) => {
    conversation?.onClose?.();
    if (revealing) { setJourneyPhase('recommendations'); state.setShowOriginal(false); }
    setActivePhase(phase);
    if (preview) {
      if (reportRef.current) reportRef.current.scrollTop = 0;
      return;
    }
    trackStudioResultAction({
      action: 'phase_navigation',
      session_id: state.sessionId || state.activeSessionId || '',
      phase,
    });
    requestAnimationFrame(() => document.getElementById(`section-${phase === 'recommendations' ? 'products' : phase}`)?.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    }));
  }, [state.activeSessionId, state.sessionId, state.setShowOriginal, conversation, revealing, preview]);

  const finishGuide = (productKey?: string) => {
    setJourneyPhase('recommendations'); setGuideRequested(false); state.setShowOriginal(false);
    if (journey) markJourneySeen(journey.key);
    handlePhaseClick('recommendations');
    requestAnimationFrame(() => {
      const group = productKey ? state.categoryGroups.find(item => item.workspaceKey === productKey) : null;
      if (group) state.scrollToCard(group.itemId);
      else {
        const section = document.getElementById('section-products');
        section?.setAttribute('tabindex', '-1'); section?.focus({ preventScroll: true });
      }
    });
  };
  const finishReveal = () => {
    state.setShowOriginal(false);
    if (journey?.findings.length) setJourneyPhase('guide'); else finishGuide();
  };
  const handleMarkerClick = useCallback((itemId: number) => {
    setActivePhase('recommendations');
    requestAnimationFrame(() => state.handleImageMarkerClick(itemId));
  }, [state.handleImageMarkerClick]);

  const markers = useMemo(
    () => state.categoryGroups.map((group, index) => ({
      itemId: group.itemId,
      label: group.categoryDisplay,
      marker: group.positionInImage,
      number: index + 1,
    })),
    [state.categoryGroups],
  );

  const heroProps = {
    naturalFrame: !!conversation && !preview,
    compareEnabled: photoFirst,
    conceptImage: conversation?.conceptImage,
    resultImage: state.resultImage,
    originalImage: state.originalImage,
    showOriginal: state.showOriginal,
    isSaved: state.isSaved,
    isDownloading: state.isDownloading,
    analysisOnly: state.analysisOnly,
    sessionId: state.sessionId ?? state.activeSessionId ?? undefined,
    markers,
    onToggleOriginal: state.setShowOriginal,
    onToggleSaved: () => state.setIsSaved(!state.isSaved),
    onDownload: state.handleDownload,
    onFullscreen: () => !state.analysisOnly && state.setIsFullScreen(true),
    onExit: conversation?.onExit || (() => state.setShowExitDecision(true)),
    onMarkerClick: handleMarkerClick,
    onImageError: conversation?.onImageError,
    onResultVisible: conversation?.onResultVisible,
    showActions: false,
  };

  return (
    <div
      className={`studio-result-page homa-v9${conversation ? ' studio-result-with-conversation' : ''}${preview ? ' studio-result-preview' : ''}`}
      dir={siteDirection()}
      data-revealing={revealing}
      style={{ fontFamily: FONT }}
    >
        {siteValue(!preview && !state.isFullScreen && !revealing && <Header hideSpacer />)}

      <Workspace className="studio-result-main" dir="ltr">
        <section className="studio-result-hero" tabIndex={-1} aria-label={t('studio.result.v2.hero.title', 'تصویر نتیجه طراحی')}>
          {preview ? <HeroImageStage {...heroProps} embedded onExit={undefined} onFullscreen={undefined} /> : revealing && state.originalImage
            ? <ResultReveal before={state.originalImage} after={state.resultImage} onComplete={finishReveal} />
            : <><DesktopHeroPanel {...heroProps} /><MobileHeroSection {...heroProps} /></>}
          {conversation?.projectStatus}
          {conversation?.productDraft?.imageNotice}
        </section>

        <section ref={reportRef} className="studio-result-content" dir={siteDirection()} data-chat-open={!!conversation?.open && !conversation.compact}>
          <nav className="studio-workspace-nav" aria-label={t('studio.result.v2.phase.label', 'مراحل نتیجه')}>
            {(['recommendations', 'analysis', 'basket'] as const).map(phase => <button type="button" key={phase} aria-current={!conversation?.open && activePhase === phase ? 'page' : undefined} onClick={() => handlePhaseClick(phase)}>{t(phase === 'basket' ? 'studioDecision.shoppingList' : `studio.result.v2.phase.${phase}`, phase)}</button>)}
            {conversation && <button type="button" aria-current={conversation.open ? 'page' : undefined} onClick={conversation.onOpen}><MessageSquare size={16} />{t('studioWorkspace.conversation', 'گفتگو')}</button>}
          </nav>
          {conversation?.panel}
          <div className="studio-result-report" hidden={!!conversation?.open && !conversation.compact}>
          <div className="studio-result-heading">
            <div>
              <p className="studio-result-eyebrow">
                {siteValue(state.analysisOnly
                  ? t('studio.result.v2.analysisOnly.label', 'تحلیل اولیه فضا')
                  : t('studio.result.v2.title', 'نتیجه طراحی'))}
              </p>
              <ProjectHeading>
                {siteValue(state.projectName || t('studio.result.v2.roomFallback', 'فضای شما'))}
                {siteValue(state.targetStyle && <span className="studio-result-heading-style">، {siteValue(state.targetStyle)}</span>)}
              </ProjectHeading>
              {(preview?.brief || !conversation) && <p className="studio-result-heading-description">{preview?.brief ?? t('studio.v9.intro', 'تصمیم‌هایی برای بهتر شدن فضایت؛ عناصر مناسب حفظ می‌شوند و خرید در خدمت طراحی است.')}</p>}
            </div>
            {!preview && <div className="studio-result-actions">
              {conversation?.history}
              <Popover>
                <PopoverTrigger asChild><Button type="button" variant="outline">
                  {t('studioDecision.projectActions', 'کارهای پروژه')}<ChevronDown size={16} aria-hidden="true" />
                </Button></PopoverTrigger>
                <PopoverContent className="studio-project-menu" aria-label={t('studioDecision.projectActions', 'کارهای پروژه')} dir={siteDirection()} align="end">
                <StudioPrintReport state={state} review={conversation?.printReview} busy={conversation?.busy} />
                <Button variant="outline" onClick={() => state.setIsSaved(!state.isSaved)} aria-pressed={state.isSaved}><Bookmark size={16} aria-hidden="true" />{t(state.isSaved ? 'studio.result.v2.saved' : 'common.save', state.isSaved ? 'ذخیره شده' : 'ذخیره')}</Button>
                {!state.analysisOnly && <Button variant="outline" onClick={state.handleDownload} disabled={state.isDownloading}><DownloadIcon size={16} aria-hidden="true" />{t('studioDecision.saveImage', 'ذخیرهٔ عکس برای ارسال')}</Button>}
                <Button variant="outline" onClick={async () => {
                  setLinkCopyFailed(false);
                  try {
                    await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
                    setLinkCopied(true);
                  } catch { setLinkCopyFailed(true); }
                }}><Share2 size={16} aria-hidden="true" />{linkCopied ? t('common.copied', 'کپی شد') : t('studioDecision.copyLink', 'کپی لینک پروژه')}</Button>
                {conversation && <small className="studio-share-hint">{t('studioDecision.privateLink', 'برای باز کردن این لینک، ورود با حساب دارای دسترسی به پروژه لازم است.')}</small>}
                {linkCopyFailed && <small role="alert">{t('studioDecision.copyError', 'لینک کپی نشد.')}</small>}
                {conversation?.toolbar}
                </PopoverContent>
              </Popover>
            </div>}
          </div>
          {(!conversation || photoFirst) && <div className="studio-v9-result-overview">
            {journey && journey.findings.length > 0 && <span>{t('studio.v9.designCount', '{{count}} تصمیم طراحی', { count: toLocalizedDigits(journey.findings.length) })}</span>}
            <span>{t('studio.v9.productCount', '{{count}} پیشنهاد محصول', { count: toLocalizedDigits(purchasableCount) })}</span>
            {checklistItems.length > 0 && <span>{t('studio.v9.completionCount', '{{count}} مورد تکمیلی', { count: toLocalizedDigits(checklistItems.length) })}</span>}
          </div>}
          {photoFirst && nextSteps.length > 0 && <section className="studio-next-steps" aria-labelledby="studio-next-steps-title">
            <h2 id="studio-next-steps-title">{siteText('از این تغییرها شروع کن')}</h2>
            <ol>{nextSteps.map(step => <li key={step.id}>
              {step.title && <strong dir="auto">{step.title}</strong>}
              <p dir="auto">{step.recommendation}</p>
              {step.reason && <small dir="auto">{step.reason}</small>}
            </li>)}</ol>
          </section>}
          {photoFirst && conversation && <button type="button" className="studio-v9-discuss" onClick={conversation.onOpen}><MessageSquare size={16} aria-hidden="true" />{photoFirst ? siteText('اصلاح طرح') : t('studio.v9.discuss', 'نظرت یا تغییری داری؟')}</button>}
          {photoFirst && purchasableCount > 0 && <button type="button" className="studio-result-guide-replay"
            onClick={() => handlePhaseClick('recommendations')}>{siteText('دیدن وسایل پیشنهادی')}</button>}
          {conversation?.status}

          <section id="section-analysis" className="studio-result-section" aria-labelledby="analysis-title" hidden={activePhase !== 'analysis'}>
            {conversation && !preview && <div className="studio-room-review">
              <h2>{t('studio.result.v2.diagnosis.label', 'تحلیل فضا')}</h2>
              {journey?.findings.some(finding => finding.before.trim()) ? (
                <ul>{journey.findings.filter(finding => finding.before.trim()).map(finding => {
                  const item = finding.purchaseKey && state.categoryGroups.find(group => group.workspaceKey === finding.purchaseKey);
                  return <li key={finding.id}>
                    <strong>{siteValue(finding.before)}</strong>
                    {finding.recommendation && <p>{siteValue(finding.recommendation)}</p>}
                    {item && <button type="button" className="studio-inline-link" onClick={() => handleMarkerClick(item.itemId)}>
                      {t('studio.result.v2.card.viewRecommendation', 'مشاهدهٔ پیشنهاد')}
                    </button>}
                  </li>;
                })}</ul>
              ) : <p>{t('studioDecision.analysisMissing', 'برای این طرح، تحلیل اختصاصی ثبت نشده است.')}</p>}
            </div>}
            {!!journey?.findings.length && <button className="studio-result-guide-replay" type="button" onClick={() => setGuideRequested(true)}>
              {siteText('مرور مرحله‌به‌مرحلهٔ تصمیم‌های طراحی')}
            </button>}
            <h2 id="analysis-title" className="sr-only">
              {t('studio.result.v2.diagnosis.label', 'تحلیل فضا')}
            </h2>

            {siteValue(state.analysisOnly && !conversation && (
              <div className="studio-analysis-only-callout" role="status">
                <div>
                  <strong>{t('studio.result.v2.analysisOnly.title', 'این نتیجه، تحلیل اولیه فضای شماست')}</strong>
                  <p>{t('studio.result.v2.analysisOnly.description', 'برای این جلسه تصویر بازطراحی تولید نشده؛ پیشنهادها همچنان بر اساس عکس اصلی و تشخیص فضای شما ارائه شده‌اند.')}</p>
                </div>
                <button
                  type="button"
                  onClick={state.handleRequestRedesignCredit}
                  disabled={state.isRequestingRedesignCredit}
                  className="studio-secondary-button"
                >
                  {siteValue(state.isRequestingRedesignCredit
                    ? t('studio.result.v2.analysisOnly.requesting', 'در حال ثبت درخواست...')
                    : t('studio.result.v2.analysisOnly.request', 'درخواست تولید تصویر بازطراحی'))}
                </button>
              </div>
            ))}

            {!preview && (!conversation || state.harmonyScore != null) && <ImpactProgressCard
              currentScore={state.harmonyScore}
              liveProjectedScore={state.liveProjectedScore}
              maxProjectedScore={state.projectedScore}
              acceptedCount={state.acceptedItems.size}
              totalCount={state.categoryGroups.length}
            />}

            {(!conversation || preview) && <SpatialDiagnosis
              harmonyScore={state.harmonyScore}
              projectedScore={state.projectedScore}
              totalPrice={state.recommendedTotalPrice}
              selectedPrice={state.selectedPrice}
              selectedCount={state.selectedCount}
              totalRecommendations={state.categoryGroups.length}
              diagnosisDetail={state.diagnosisDetail}
              diagnosisExpanded={state.diagnosisExpanded}
              onToggleDiagnosis={() => state.setDiagnosisExpanded(!state.diagnosisExpanded)}
              detectedContext={{
                roomType: state.projectName,
                targetStyle: state.targetStyle,
                naturalLight: '',
                dominantSurfaces: '',
              }}
              diagnosisActions={diagnosisActions}
              onScrollToStep={handleMarkerClick}
              onNavigateToRecommendations={() => handlePhaseClick('recommendations')}
              detailsContent={preview?.analysis ?? conversation?.details}
              costsInProductSummary={!!conversation?.productDraft}
              priceUnknown={conversation?.priceUnknown}
              evidenceOnly={!!conversation}
            />}
          </section>

          <section id="section-products" className="studio-result-section" aria-labelledby="products-title" hidden={activePhase !== 'recommendations'}>
            <div className="studio-section-heading">
              <div>
                <p className="studio-result-eyebrow">{t('studio.result.v2.phase.recommendations', 'پیشنهادها')}</p>
                <h2 id="products-title">{t('studioProductLayout.title', 'محصولات پیشنهادی')}</h2>
              </div>
              {!conversation && <span className="studio-count-badge">{toLocalizedDigits(purchasableCount)}</span>}
            </div>

            {conversation?.productDraft?.summary}
            {siteValue(productTierGroups.map(({ tier, items }, tierIndex) => (
              <TierSection
                key={tier}
                hideHeading={!!conversation && productTierGroups.length === 1}
                tier={tier}
                items={items}
                allCategoryGroups={state.categoryGroups}
                onMakePrimary={state.makePrimaryProduct}
                productDraftRow={conversation?.productDraft?.row}
                stepStartIndex={tierStepOffsets[tierIndex] || 0}
                priorityRankedIds={state.priorityRankedIds}
                expandedWhyGroups={state.expandedWhyGroups}
                acceptedItems={state.acceptedItems}
                basketProductIds={state.basketProductIds}
                isSaved={state.isSaved}
                sessionId={state.sessionId ?? state.activeSessionId ?? undefined}
                onToggleWhy={state.toggleWhyExpanded}
                onProductClick={product => { if (conversation) trackPostDesign('product_view'); state.handleProductClick(product); }}
                onRefineProduct={conversation?.productDraft ? undefined : conversation?.onRefineProduct}
                busy={conversation?.busy}
                onToggleSaved={() => state.setIsSaved(!state.isSaved)}
                onToggleAccepted={state.toggleAcceptedItem}
                onToggleBasketProduct={state.toggleBasketProduct}
                onScrollToAnalysis={() => handlePhaseClick('analysis')}
                onUpdateQuantity={(itemId, quantity) => state.updateItemQuantity(itemId, quantity)}
              />
            )))}

            {siteValue(state.categoryGroups.length === 0 && (
              <div className="studio-empty-state">
                <p>{t('studio.result.v2.noRecommendations', 'هنوز پیشنهادی برای این جلسه آماده نشده است.')}</p>
              </div>
            ))}

            {preview ? checklistItems.map(item => (
              <article key={item.id} id={`recommendation-${item.id}`} tabIndex={-1} className="studio-sourcing">
                <h3>{siteValue(item.name)}</h3>
                <p>{siteValue(item.aiReasoning)}</p>
                <small>{preview.sourcingNote}</small>
              </article>
            )) : <CompletionChecklist key={state.sessionId || state.activeSessionId || 'draft'} sessionId={state.sessionId || state.activeSessionId || undefined}
              items={checklistItems}
              checkedIds={state.checklistCheckedIds}
              onToggleItem={state.toggleChecklistItem}
            />}

            {[
              { key: 'layout', title: 'بهبود چیدمان', items: layoutItems },
              { key: 'services', title: 'خدمات اجرایی و تغییرات کالبدی', items: serviceItems },
            ].map(section => section.items.length > 0 && <section key={section.key} className="studio-action-section" aria-labelledby={`studio-${section.key}-title`}>
              <div className="studio-tier-heading"><h3 id={`studio-${section.key}-title`}>{siteValue(section.title)}</h3><span>{siteValue(section.items.length)}</span></div>
              {section.items.map(group => <ActionRecommendationCard key={group.itemId} group={group} selected={state.acceptedItems.has(group.itemId)} onToggle={() => state.toggleAcceptedItem(group.itemId)} />)}
            </section>)}

            {!preview && (serviceItems.some(item => state.acceptedItems.has(item.itemId)) || checklistItems.some(item => state.checklistCheckedIds.has(item.id))) && <UnifiedConsultationCTA
              serviceItems={serviceItems}
              acceptedServiceIds={state.acceptedItems}
              sourcingItems={checklistItems}
              checkedSourcingIds={state.checklistCheckedIds}
            />}
          </section>

          <div id="section-basket" ref={basketSectionRef} className="studio-result-section studio-result-basket-section" hidden={activePhase !== 'basket'}>
            <InvoiceSummary
              onBrowseRecommendations={() => handlePhaseClick('recommendations')}
              categoryGroups={state.categoryGroups}
              acceptedItems={state.acceptedItems}
              basketProductIds={state.basketProductIds}
              selectedPrice={state.selectedPrice}
              onToggleAccepted={state.toggleAcceptedItem}
              onToggleBasketProduct={state.toggleBasketProduct}
              onFinalize={preview ? undefined : state.handleFinalize}
              isFinalizing={state.isFinalizing}
              onUpdateQuantity={state.updateItemQuantity}
              onUpdateProductQuantity={state.updateProductQuantity}
              productQuantityOverrides={state.productQuantityOverrides}
            />

            <div id="section-feedback" className="studio-result-feedback">
              {preview ? <p className="studio-result-heading-description">{preview.priceNote}</p> : !conversation && <InlineFeedbackWidget flow="studio" sessionId={state.activeSessionId || state.sessionId} />}
            </div>
          </div>
          {conversation?.afterReport}
          </div>
        </section>
      </Workspace>

      {(journeyPhase === 'guide' || guideRequested) && journey && <AnalysisGuide findings={journey.findings} image={state.resultImage} onClose={() => finishGuide()} onProduct={key => finishGuide(key)} />}
      {!preview && <CollectionSummary
        activePhase={activePhase}
        onNavigateToPhase={handlePhaseClick}
        selectedPrice={state.selectedPrice}
        selectedCount={state.selectedCount}
        totalCount={purchasableCount}
        totalRecommendations={state.categoryGroups.length}
        isAtBasket={activePhase === 'basket'}
        onOpenChat={conversation?.onOpen}
        chatOpen={conversation?.open}
      />}

      <AnimatePresence>
        {siteValue(state.isFullScreen && !state.analysisOnly && (
          <FullscreenOverlay
            resultImage={state.resultImage}
            originalImage={state.originalImage}
            showOriginal={state.showOriginal}
            isSaved={state.isSaved}
            isDownloading={state.isDownloading}
            onClose={() => state.setIsFullScreen(false)}
            onToggleOriginal={state.setShowOriginal}
            onToggleSaved={() => state.setIsSaved(!state.isSaved)}
            onDownload={state.handleDownload}
          />
        ))}
      </AnimatePresence>

      {siteValue(state.selectedProduct && (
        <StudioProductSheet
          preview={!!preview}
          sessionId={state.sessionId || state.activeSessionId || undefined}
          product={state.selectedProduct}
          isOpen
          onClose={() => state.setSelectedProduct(null)}
          onRefineProduct={conversation?.onRefineProduct}
          selectionDisabled={conversation?.productDraft?.disabled}
          onMakePrimary={() => {
            if (conversation?.productDraft && state.selectedProduct?.draftAlternative) {
              const chosen = state.selectedProduct;
              return conversation.productDraft.onChoose(chosen).then(saved => {
                if (saved) state.setSelectedProduct(null);
                return saved;
              });
            }
            const group = state.categoryGroups.find(item => item.products.some(product => product.id === state.selectedProduct!.id));
            if (group) state.makePrimaryProduct(group.itemId, state.selectedProduct!.id);
            state.setSelectedProduct(null);
          }}
          isAlternative={conversation?.productDraft ? !!state.selectedProduct.draftAlternative :
            state.categoryGroups.some(group => group.products.slice(1).some(product => product.id === state.selectedProduct!.id))}
          isInBasket={state.basketProductIds.has(state.selectedProduct.id)}
          onToggleBasket={() => state.toggleBasketProduct(state.selectedProduct!.id)}
          onPreview={conversation && !conversation.productDraft ? () => { const product = state.selectedProduct; state.setSelectedProduct(null); if (product) conversation.onPreview(product); } : undefined}
          previewBusy={conversation?.busy}
        />
      ))}

      <AnimatePresence>
        {siteValue(state.showExitDecision && (
          <ExitDecisionModal
            onConfirm={() => { state.setIsSaved(true); state.setShowExitDecision(false); state.navigate('/studio'); }}
            onCancel={() => state.setShowExitDecision(false)}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {siteValue(state.isLoading && (
          <div className="studio-loading-overlay" role="status" aria-live="polite">
            <Loader2 className="animate-spin" size={32} />
            <span>{t('common.loading', 'در حال بارگذاری...')}</span>
          </div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {siteValue(state.showDownloadReady && (
          <DownloadReadyModal onConfirm={state.handleConfirmDownload} onCancel={state.handleCancelDownload} />
        ))}
      </AnimatePresence>
    </div>
  );
}
