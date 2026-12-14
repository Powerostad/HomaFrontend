import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { useStudioResultPreview } from "../../../../src/pages/RoomRedesign/hooks/useConversationStudioResult";
import { toStudioCategoryGroups } from "../../../../src/pages/RoomRedesign/services/studioResultAdapter";
import type { ExecutionPlan } from "../../../../src/pages/RoomRedesign/services/redesignChatService";
import { studioV2Fixture } from "../../../../src/pages/Studio/dev/studioV2Fixture";
import type { CompletionChecklistItem } from "../../../../src/pages/Studio/result/types";
import type { PrintReportState } from "../../../../src/pages/Studio/result/printReportModel";
import { CompletionChecklist } from "../../../../src/pages/Studio/result/CompletionChecklist";
import { InvoiceSummary } from "../../../../src/pages/Studio/result/InvoiceSummary";
import { PrintReportDocument, StudioPrintReport } from "../../../../src/pages/Studio/result/StudioPrintReport";
import { UnifiedConsultationCTA } from "../../../../src/pages/Studio/result/UnifiedConsultationCTA";
import "../../../../src/pages/Studio/result/studio-result.css";
import "../../../../src/pages/Studio/result/studio-product-layout.css";

const previewI18n = createPublicI18n();
const resultImage = "/images/studio/preset-warm-living.webp";
const originalImage = "/images/studio/preset-modern-living.webp";
const actionPlan: ExecutionPlan = {
  ...studioV2Fixture,
  free_actions: [{ instruction_fa: "پایه‌های جلویی مبل را روی فرش قرار دهید.", reason_fa: "انسجام بیشتر محدودهٔ نشیمن." }],
};
const sourcingPlan: ExecutionPlan = {
  ...studioV2Fixture,
  purchases: [{ ...studioV2Fixture.purchases[0], item_id: "light", source_item_id: "light", category: "روشنایی",
    product: null, alternatives: [], reason_fa: "نور گرم یک لایهٔ روشنایی ملایم به فضا اضافه می‌کند." }],
};

function Provider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={previewI18n}><MemoryRouter initialEntries={["/studio/chat/local-fixture"]}><div lang="fa" dir="rtl">{children}</div></MemoryRouter></I18nextProvider>;
}

function ResultState({ children }: { children: (state: ReturnType<typeof useStudioResultPreview>) => ReactNode }) {
  const state = useStudioResultPreview({ plan: studioV2Fixture, resultImage, originalImage, showOriginal: false, onToggleOriginal: () => {} });
  return <>{children(state)}</>;
}

function printState(state: ReturnType<typeof useStudioResultPreview>): PrintReportState {
  return { projectName: state.projectName, originalImage: state.originalImage, resultImage: state.resultImage,
    analysisOnly: state.analysisOnly, categoryGroups: state.categoryGroups, basketProductIds: state.basketProductIds,
    productQuantityOverrides: state.productQuantityOverrides, diagnosisDetail: state.diagnosisDetail };
}

function checklistItems(): CompletionChecklistItem[] {
  return toStudioCategoryGroups(sourcingPlan).filter(group => group.actionStatus === "custom_order").map(group => ({
    id: group.itemId, name: group.categoryDisplay, category: group.category, imageUrl: group.products[0]?.image || "",
    aiReasoning: group.recommendationReasonFa || group.designRationaleFa, specifications: group.sourcingSpecs,
  }));
}

export function PrintReportDocumentAssetPreview() {
  return <Provider><ResultState>{state => <div className="w-[820px] bg-white p-8"><PrintReportDocument state={printState(state)} date="2026-12-14T00:00:00Z" /></div>}</ResultState></Provider>;
}

export function StudioPrintReportAssetPreview() {
  return <Provider><ResultState>{state => <StudioPrintReport state={printState(state)} busy={false} />}</ResultState></Provider>;
}

export function InvoiceSummaryAssetPreview() {
  return <Provider><ResultState>{state => {
    const productId = state.categoryGroups[0]?.products[0]?.id;
    return <InvoiceSummary categoryGroups={state.categoryGroups} acceptedItems={new Set()} basketProductIds={new Set(productId ? [productId] : [])}
      selectedPrice={state.categoryGroups[0]?.products[0]?.price || 0} onToggleBasketProduct={() => {}} onFinalize={() => {}}
      onUpdateQuantity={() => {}} onUpdateProductQuantity={() => {}} productQuantityOverrides={new Map()} />;
  }}</ResultState></Provider>;
}

export function CompletionChecklistAssetPreview() {
  return <Provider><div className="w-[760px]"><CompletionChecklist items={checklistItems()} checkedIds={new Set()}
    onToggleItem={() => {}} sessionId="tempo-studio-results-preview" /></div></Provider>;
}

export function ConsultationAssetPreview() {
  const serviceItems = toStudioCategoryGroups(actionPlan).filter(group => group.actionStatus === "architectural");
  return <Provider><UnifiedConsultationCTA serviceItems={serviceItems} acceptedServiceIds={new Set(serviceItems.map(item => item.itemId))}
    sourcingItems={[]} checkedSourcingIds={new Set()} /></Provider>;
}
