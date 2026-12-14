import { Page, Section } from "./Chrome";

const exceptions = [
  {
    name: "مسیر فعال Studio intake · wrapper و providerها",
    evidence: "The production /studio route is App.tsx:92–94 → StudioStartPage.tsx:57–65 → StudioIntake.tsx:32–33 → StudioHomeIntake. Home intake renders Header at StudioHomeIntake.tsx:141; Header calls useAuth and useBasket (Header.tsx:31, 48), so the production provider tree is required (AppProviders.tsx:21–30). BasketProvider hydrates even anonymous sessions after auth initialization (BasketContext.tsx:123–129), issuing GET /api/basket/ (basketService.ts:23–25). This route wrapper is omitted to avoid guest API reads. StudioHomeIntake also checks /recommendations/chat/start-credit/ at step 3 (StudioHomeIntake.tsx:75–86) and forwards a built intake to its route callback on submit (StudioHomeIntake.tsx:123–135). No credit or analysis request is represented here.",
  },
  {
    name: "پرداخت و رسید",
    evidence: "src/pages/RoomRedesign/intake/StudioCreditPurchase.tsx:57–80 loads offer/receipt state; :92–112 posts checkout; :120–130 posts payment verification. It is not mounted or represented with a fake offer here.",
  },
  {
    name: "ورود و نگه‌داری session",
    evidence: "src/pages/RoomRedesign/intake/StudioStartPage.tsx:39–51 handles protected routes and credit pages; :53–68 wires login success and pending intake. StudioStartPage/AuthModal/ProtectedRoute are excluded from standalone canvas previews.",
  },
  {
    name: "جست‌وجوی ناحیه در Google Lens",
    evidence: "src/components/studio/ImageSearchMode.tsx:91–96 uploads a cropped image to /v1/utils/temp-image/; :115–139 opens Google Lens and returns the uploaded URL. No active search-mode preset is provided.",
  },
  {
    name: "پرامپت تولید تصویر در حالت توسعه",
    evidence: "src/pages/RoomRedesign/intake/InitialPromptEditor.tsx:11–25 GETs /recommendations/chat/image-first/initial-prompt/ on mount and may read localStorage. It is not rendered.",
  },
  {
    name: "مسیر intake قدیمی و صفحهٔ تحلیل V1",
    evidence: "HomaIntakeFlow is only defined in src/pages/RoomRedesign/intake/HomaIntakeFlow.tsx and is not referenced by app routes. PhotoIntakeScreen, PhotoReviewContextScreen, GoalChips, RoomTypeSelector, OptionalUserNoteInput, PhotoTipsBottomSheet, BadPhotoWarning, IntakeGuide and AnalysisLoadingScreen are not mounted by the current /studio route. Legacy panels are labeled as such in their boards.",
  },
  {
    name: "قطعات بارگذاری بدون call site",
    evidence: "InitialAnalysisLoading.tsx, DiscoveryLoading.tsx and DiscoveryProgress.tsx have no app call sites in src; current RoomRedesignPage uses StudioDiscovery, which wraps HomaLoadingExperience. The legacy components are shown with maintenance-only usage notes.",
  },
  {
    name: "ContextLock",
    evidence: "src/components/studio/ContextLock.tsx is presentational and safe, but has no current app call site. It is documented for reference and should not be read as a current route surface.",
  },
];

export function BoardExceptions() {
  return (
    <Page
      title="مرزها و استثناها"
      description="این فهرست مشخص می‌کند کدام نماها با fixtureهای محلی ایمن‌اند و کدام مسیرها به backend، هویت یا تجارت وابسته‌اند."
    >
      <div className="space-y-4">
        {exceptions.map((item) => (
          <Section key={item.name} title={item.name}>
            <p dir="ltr" className="text-xs leading-6 text-content-secondary">{item.evidence}</p>
          </Section>
        ))}
      </div>
    </Page>
  );
}
