import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { ActionRecommendationCard } from "../../../../src/pages/Studio/result/ActionRecommendationCard";
import { CompletionChecklist } from "../../../../src/pages/Studio/result/CompletionChecklist";
import { HeroImageStage } from "../../../../src/pages/Studio/result/HeroImagePanel";
import { ImpactProgressCard } from "../../../../src/pages/Studio/result/ImpactProgressCard";
import { InvoiceSummary } from "../../../../src/pages/Studio/result/InvoiceSummary";
import { ProductRefinement } from "../../../../src/pages/Studio/result/ProductRefinement";
import { RecommendationCard } from "../../../../src/pages/Studio/result/RecommendationCard";
import { SpatialDiagnosis } from "../../../../src/pages/Studio/result/SpatialDiagnosis";
import { StudioPrintReport, PrintReportDocument } from "../../../../src/pages/Studio/result/StudioPrintReport";
import { StudioProductSheet } from "../../../../src/pages/Studio/result/StudioProductSheet";
import { StudioResultView } from "../../../../src/pages/Studio/result/StudioResultView";
import { ProductDetailSheet } from "../../../../src/pages/Studio/components/ProductDetailSheet";
import { TierSection } from "../../../../src/pages/Studio/result/TierSection";
import { UnifiedConsultationCTA } from "../../../../src/pages/Studio/result/UnifiedConsultationCTA";
import { StudioImage } from "../../../../src/pages/RoomRedesign/components/StudioImage";
import { StudioProductCard } from "../../../../src/pages/RoomRedesign/components/StudioProductCard";
import { StudioProductCollection } from "../../../../src/pages/RoomRedesign/components/StudioProductCollection";
import { StudioResultsActions } from "./BoardActions";
import { StudioResultsAnalysisGuide } from "./BoardAnalysisGuide";
import { StudioResultsCollectionSummary } from "./BoardCollectionSummary";
import { StudioResultsDebt } from "./BoardDebt";
import { StudioResultsIntro } from "./BoardIntro";
import { StudioResultsJourneyReveal } from "./BoardJourneyReveal";
import { StudioResultsLegacyRoomRedesign } from "./BoardLegacyRoomRedesign";
import { StudioResultsProductDetail } from "./BoardProductDetail";
import { StudioResultsRecommendations } from "./BoardRecommendations";
import { StudioResultsReports } from "./BoardReports";
import { StudioResultsWorkspace } from "./BoardWorkspace";
import { ActionRecommendationAssetPreview, ImpactProgressAssetPreview, RecommendationCardAssetPreview, SpatialDiagnosisAssetPreview, StudioResultCompositePreview, TierSectionAssetPreview } from "./ResultPreviews";
import { CompletionChecklistAssetPreview, ConsultationAssetPreview, InvoiceSummaryAssetPreview, PrintReportDocumentAssetPreview, StudioPrintReportAssetPreview } from "./ReportPreviews";
import { HeroImageAssetPreview, StudioImageAssetPreview } from "./WorkspacePreviews";
import { ProductDetailSheetAssetPreview, ProductRefinementAssetPreview, StudioProductCardAssetPreview, StudioProductCollectionAssetPreview, StudioProductSheetAssetPreview } from "./ProductPreviews";
import { AnalysisGuideAssetPreview, CollectionSummaryAssetPreview, ResultRevealAssetPreview } from "./JourneyPreviews";
import { AnalysisGuide, ResultReveal } from "../../../../src/pages/Studio/result/IntegratedResultJourney";
import { CollectionSummary } from "../../../../src/pages/Studio/result/CollectionSummary";

export default function DesignSystemCanvas() {
  return (
    <Canvas name="Studio Results">
      <Storyboard id="StudioResultsIntro" name="Studio results · V9 result shell" component={StudioResultsIntro} layout={{ x: 0, y: 0 }} />
      <Storyboard id="StudioResultsRecommendations" name="Studio results · Recommendations" component={StudioResultsRecommendations} layout={{ x: 1500, y: 0 }} />
      <Storyboard id="StudioResultsActions" name="Studio results · Analysis and actions" component={StudioResultsActions} layout={{ x: 3000, y: 0 }} />
      <Storyboard id="StudioResultsWorkspace" name="Studio results · Image workspace" component={StudioResultsWorkspace} layout={{ x: 4500, y: 0 }} />
      <Storyboard id="StudioResultsProductDetail" name="Studio results · Product details" component={StudioResultsProductDetail} layout={{ x: 6000, y: 0 }} />
      <Storyboard id="StudioResultsReports" name="Studio results · Actions and reports" component={StudioResultsReports} layout={{ x: 7500, y: 0 }} />
      <Storyboard id="StudioResultsLegacyRoomRedesign" name="Studio results · Workspace scope" component={StudioResultsLegacyRoomRedesign} layout={{ x: 9000, y: 0 }} />
      <Storyboard id="StudioResultsDebt" name="Design System Debt" component={StudioResultsDebt} layout={{ x: 10500, y: 0 }} />
      <Storyboard id="StudioResultsJourneyReveal" name="Studio results · before and after reveal" component={StudioResultsJourneyReveal} layout={{ x: 12000, y: 0 }} />
      <Storyboard id="StudioResultsAnalysisGuide" name="Studio results · analysis guide" component={StudioResultsAnalysisGuide} layout={{ x: 13500, y: 0 }} />
      <Storyboard id="StudioResultsCollectionSummary" name="Studio results · selection summary" component={StudioResultsCollectionSummary} layout={{ x: 15000, y: 0 }} />
    </Canvas>
  );
}

defineAsset(StudioResultView, {
  libraries: ["Design System"],
  usageInstructions: "The composed Studio result screen. It needs real result state and router context; use the local preview wrapper only to inspect the approved V9 shell, and provide live state at the route call site.",
  variants: { V9ResultPreview: { render: () => <StudioResultCompositePreview /> } },
});

defineAsset(RecommendationCard, {
  libraries: ["Design System"],
  usageInstructions: "Single V9 product recommendation row with local alternative disclosure, selection, and product detail callbacks. Supply current category and catalogue data; preserve open photographic presentation.",
  variants: { V9Recommendation: { render: () => <RecommendationCardAssetPreview /> } },
});

defineAsset(TierSection, {
  libraries: ["Design System"],
  usageInstructions: "Group active Studio recommendation rows by intervention tier. Use the existing result state for rankings, selections and actions.",
  variants: { QuickWin: { render: () => <TierSectionAssetPreview /> } },
});

defineAsset(ActionRecommendationCard, {
  libraries: ["Design System"],
  usageInstructions: "Non-product Studio action such as a layout adjustment or execution service. Keep selection and consultation state in the result caller.",
  variants: { LayoutGuidance: { render: () => <ActionRecommendationAssetPreview /> } },
});

defineAsset(SpatialDiagnosis, {
  libraries: ["Design System"],
  usageInstructions: "V9 summary of room diagnosis, selected changes and cost status. Pass measured scores only when the analysis provides them.",
  variants: { LocalFixture: { render: () => <SpatialDiagnosisAssetPreview /> } },
});

defineAsset(ImpactProgressCard, {
  libraries: ["Design System"],
  usageInstructions: "Progress summary for accepted Studio changes. Supply real counts; add measured score props only when known.",
  variants: { CurrentSelection: { render: () => <ImpactProgressAssetPreview /> } },
});

defineAsset(HeroImageStage, {
  libraries: ["Design System"],
  usageInstructions: "V9 result image with before/after control and optional placement markers. Use real image URLs and normalized marker positions from result data.",
  variants: { ResultWithPlacement: { render: () => <HeroImageAssetPreview /> } },
});

defineAsset(StudioProductSheet, {
  libraries: ["Design System"],
  usageInstructions: "Current V9 product details sheet. The active result opens the same sheet for main and alternative products; pass preview only for isolated local fixtures.",
  variants: { V9Fixture: { render: () => <StudioProductSheetAssetPreview /> } },
});

defineAsset(ProductDetailSheet, {
  libraries: ["Design System"],
  usageInstructions: "Shared product detail sheet used by Shared and Gallery screens. The V9 Studio result uses StudioProductSheet instead; keep this component for its existing callers and use the local preview only to inspect the shared/gallery presentation.",
  variants: { SharedAndGallery: { render: () => <ProductDetailSheetAssetPreview /> } },
});

defineAsset(ResultReveal, {
  libraries: ["Design System"],
  usageInstructions: "Before/after arrival transition used by StudioResultView. Provide the original and result image URLs and advance the journey from onComplete; the local asset variant includes a replay trigger after the animation finishes.",
  variants: { LocalJourney: { render: () => <ResultRevealAssetPreview /> } },
});

defineAsset(AnalysisGuide, {
  libraries: ["Design System"],
  usageInstructions: "Step-through summary of concrete design findings. Provide journey findings and the actual result image; route onClose and onProduct through the Studio result journey owner. The asset preview uses local findings and inert callbacks.",
  variants: { LocalFindings: { render: () => <AnalysisGuideAssetPreview /> } },
});

defineAsset(CollectionSummary, {
  libraries: ["Design System"],
  usageInstructions: "Persistent result navigation and selected-product summary. Connect phase changes and selection counts to the Studio result state; the local variant changes phase only and uses fixture totals.",
  variants: { LocalSelection: { render: () => <CollectionSummaryAssetPreview /> } },
});

defineAsset(ProductRefinement, {
  libraries: ["Design System"],
  usageInstructions: "Optional request to refine one recommendation. Keep request state in the caller and submit only after the user enters a message.",
  variants: { LocalOnly: { render: () => <ProductRefinementAssetPreview /> } },
});

defineAsset(StudioProductCollection, {
  libraries: ["Design System"],
  usageInstructions: "Execution-plan product list used during Studio discovery. It preserves plan item identity for preview actions and keeps alternatives local to each item.",
  variants: { V2Plan: { render: () => <StudioProductCollectionAssetPreview /> } },
});

defineAsset(StudioProductCard, {
  libraries: ["Design System"],
  usageInstructions: "Catalogue card for a selected plan product or a compact alternative. Keep catalogue verification status and safe merchant URLs from the source item.",
  variants: { SelectedProduct: { render: () => <StudioProductCardAssetPreview /> } },
});

defineAsset(StudioImage, {
  libraries: ["Design System"],
  usageInstructions: "Saved RoomRedesign image with one refresh attempt for an expired signed URL. Supply a version key that changes with the source image.",
  variants: { SavedImage: { render: () => <StudioImageAssetPreview /> } },
});

defineAsset(CompletionChecklist, {
  libraries: ["Design System"],
  usageInstructions: "Follow-up list for items that appear in the design but are not purchasable. Keep its session key unique to the result and provide verified sourcing guidance only.",
  variants: { LocalSourcing: { render: () => <CompletionChecklistAssetPreview /> } },
});

defineAsset(InvoiceSummary, {
  libraries: ["Design System"],
  usageInstructions: "Studio-specific selected-product summary. It is not the shared basket; connect result-local selections and finalize behavior at the caller.",
  variants: { SelectedStudioItem: { render: () => <InvoiceSummaryAssetPreview /> } },
});

defineAsset(PrintReportDocument, {
  libraries: ["Design System"],
  usageInstructions: "Printable Studio result document. Render the content for preview; trigger the browser print dialog only after explicit user action.",
  variants: { ResultReport: { render: () => <PrintReportDocumentAssetPreview /> } },
});

defineAsset(StudioPrintReport, {
  libraries: ["Design System"],
  usageInstructions: "User-controlled print report preview and print action. It does not print on mount; pass result state and an optional discovery review.",
  variants: { PrintAction: { render: () => <StudioPrintReportAssetPreview /> } },
});

defineAsset(UnifiedConsultationCTA, {
  libraries: ["Design System"],
  usageInstructions: "Contact action shown for explicitly selected execution or sourcing items. Keep the selection set in Studio result state.",
  variants: { SelectedService: { render: () => <ConsultationAssetPreview /> } },
});
