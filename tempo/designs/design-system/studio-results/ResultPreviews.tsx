import type { CSSProperties, ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { useStudioResultPreview } from "../../../../src/pages/RoomRedesign/hooks/useConversationStudioResult";
import { toStudioCategoryGroups } from "../../../../src/pages/RoomRedesign/services/studioResultAdapter";
import type { ExecutionPlan } from "../../../../src/pages/RoomRedesign/services/redesignChatService";
import { studioV2Fixture } from "../../../../src/pages/Studio/dev/studioV2Fixture";
import type { DiagnosisAction } from "../../../../src/pages/Studio/result/DiagnosisActionCard";
import { ActionRecommendationCard } from "../../../../src/pages/Studio/result/ActionRecommendationCard";
import { ImpactProgressCard } from "../../../../src/pages/Studio/result/ImpactProgressCard";
import { RecommendationCard } from "../../../../src/pages/Studio/result/RecommendationCard";
import { SpatialDiagnosis } from "../../../../src/pages/Studio/result/SpatialDiagnosis";
import { StudioResultView } from "../../../../src/pages/Studio/result/StudioResultView";
import { TierSection } from "../../../../src/pages/Studio/result/TierSection";
import "../../../../src/pages/Studio/result/studio-result.css";
import "../../../../src/pages/Studio/result/studio-workspace.css";
import "../../../../src/pages/Studio/result/studio-product-layout.css";
import "../../../../src/pages/Studio/result/v9-polished.css";

const previewI18n = createPublicI18n();
const resultImage = "/images/studio/preset-warm-living.webp";
const originalImage = "/images/studio/preset-modern-living.webp";
const actionPlan: ExecutionPlan = {
  ...studioV2Fixture,
  free_actions: [{ instruction_fa: "پایه‌های جلویی مبل را روی فرش قرار دهید.", reason_fa: "انسجام بیشتر محدودهٔ نشیمن." }],
};
const actionGroups = toStudioCategoryGroups(actionPlan);

function Providers({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <I18nextProvider i18n={previewI18n}>
      <MemoryRouter initialEntries={["/studio/chat/local-fixture"]}>
        <div lang="fa" dir="rtl" className={className}>{children}</div>
      </MemoryRouter>
    </I18nextProvider>
  );
}

function ResultState({ children, plan = studioV2Fixture }: {
  children: (state: ReturnType<typeof useStudioResultPreview>) => ReactNode;
  plan?: ExecutionPlan;
}) {
  const state = useStudioResultPreview({ plan, resultImage, originalImage, showOriginal: false, onToggleOriginal: () => {} });
  return <>{children(state)}</>;
}

function ResultComposite() {
  return (
    <ResultState>
      {state => <StudioResultView state={state} preview={{
        brief: "نمونهٔ محلی رابط نتایج؛ داده‌ها، محصول و قیمت فقط برای پیش‌نمایش‌اند.",
        analysis: <p>فیکسچر نمونهٔ V2، فقط برای بررسی چیدمان و حالات رابط.</p>,
        sourcingNote: "اطلاعات کالا در این نمونه قابل سفارش نیست.",
        priceNote: "قیمت نمونهٔ نمایشی است.",
      }} />}
    </ResultState>
  );
}

export function StudioResultCompositePreview({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Providers className={className}><div style={style}><ResultComposite /></div></Providers>;
}

export function RecommendationCardAssetPreview() {
  return <Providers><ResultState>{state => {
    const group = state.categoryGroups[0];
    return <RecommendationCard group={group} tier="quick_win" isTopPriority priorityRank={1} isWhyExpanded={false} isSaved={false}
      basketProductIds={state.basketProductIds} onToggleWhy={() => state.toggleWhyExpanded(group.itemId)} onProductClick={state.handleProductClick}
      onToggleSaved={() => state.setIsSaved(!state.isSaved)} onToggleAccepted={() => state.toggleAcceptedItem(group.itemId)}
      onToggleBasketProduct={state.toggleBasketProduct} onUpdateQuantity={quantity => state.updateItemQuantity(group.itemId, quantity)}
      onMakePrimary={productId => state.makePrimaryProduct(group.itemId, productId)} />;
  }}</ResultState></Providers>;
}

export function TierSectionAssetPreview() {
  return <Providers><ResultState>{state => <TierSection tier="quick_win" items={state.tierGroups[0]?.items || []}
    allCategoryGroups={state.categoryGroups} priorityRankedIds={state.priorityRankedIds} expandedWhyGroups={state.expandedWhyGroups}
    acceptedItems={state.acceptedItems} basketProductIds={state.basketProductIds} isSaved={state.isSaved} sessionId="local-ui-preview"
    onToggleWhy={state.toggleWhyExpanded} onProductClick={state.handleProductClick} onToggleSaved={() => state.setIsSaved(!state.isSaved)}
    onToggleAccepted={state.toggleAcceptedItem} onToggleBasketProduct={state.toggleBasketProduct}
    onUpdateQuantity={state.updateItemQuantity} onMakePrimary={state.makePrimaryProduct} />}</ResultState></Providers>;
}

export function ActionRecommendationAssetPreview() {
  const group = actionGroups.find(item => item.actionKind === "layout")!;
  return <Providers><ActionRecommendationCard group={group} selected={false} onToggle={() => {}} /></Providers>;
}

export function SpatialDiagnosisAssetPreview() {
  return <Providers><ResultState plan={actionPlan}>{state => {
    const actions: DiagnosisAction[] = state.categoryGroups.map(group => ({
      id: group.itemId,
      status: group.impactLevel === "high" ? "critical" : group.impactLevel === "medium" ? "warning" : "good",
      title: group.categoryDisplay,
      diagnosis: group.recommendationReasonFa || "این بخش از فضا به توجه بیشتری نیاز دارد.",
      solution: group.designRationaleFa || "یک تغییر هماهنگ با سبک و مقیاس فضا.",
      ctaText: "مشاهدهٔ پیشنهاد",
      linkedItemId: group.itemId,
      harmonyImpact: group.impactLevel === "high" ? 80 : group.impactLevel === "medium" ? 50 : 30,
      iconType: "default",
      placements: group.placements,
      impactKnown: group.impactKnown,
    }));
    return <SpatialDiagnosis totalPrice={state.recommendedTotalPrice} selectedPrice={state.selectedPrice} selectedCount={state.selectedCount}
      totalRecommendations={state.categoryGroups.length} diagnosisDetail={state.diagnosisDetail} diagnosisExpanded onToggleDiagnosis={() => {}}
      diagnosisActions={actions} onScrollToStep={state.scrollToCard} onNavigateToRecommendations={() => {}} priceUnknown />;
  }}</ResultState></Providers>;
}

export function ImpactProgressAssetPreview() {
  return <Providers><ResultState>{state => <ImpactProgressCard acceptedCount={state.acceptedItems.size} totalCount={state.categoryGroups.length} />}</ResultState></Providers>;
}
