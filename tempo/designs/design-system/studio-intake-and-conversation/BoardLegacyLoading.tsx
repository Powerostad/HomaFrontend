import { DiscoveryLoadingAssetPreview, DiscoveryProgressAssetPreview, InitialAnalysisLoadingAssetPreview } from "./AssetPreviews";
import { Page, Sample, Section, ScopeNote } from "./Chrome";

export function BoardLegacyLoading() {
  return (
    <Page
      title="اجزای بارگذاری دیگر · legacy"
      description="این سه قطعهٔ presentational در سورس باقی مانده‌اند، اما call site فعال ندارند. مسیر فعلی discovery در StudioDiscovery ثبت شده است."
    >
      <ScopeNote title="نمایش برای نگهداری">
        InitialAnalysisLoading، DiscoveryLoading و DiscoveryProgress در این برد به‌عنوان قطعات بلااستفادهٔ فعلی علامت‌گذاری شده‌اند؛ از آن‌ها به‌جای روند جاری StudioDiscovery استفاده نکن.
      </ScopeNote>
      <div className="space-y-5">
        <Section title="InitialAnalysisLoading">
          <Sample label="No analysis yet"><InitialAnalysisLoadingAssetPreview /></Sample>
        </Section>
        <Section title="DiscoveryLoading">
          <div className="grid grid-cols-2 gap-6">
            <Sample label="No plan"><DiscoveryLoadingAssetPreview /></Sample>
            <Sample label="Plan saved"><DiscoveryLoadingAssetPreview hasPlan /></Sample>
          </div>
        </Section>
        <Section title="DiscoveryProgress">
          <div className="space-y-4">
            <Sample label="Initial analysis pending"><DiscoveryProgressAssetPreview /></Sample>
            <Sample label="Analysis accepted"><DiscoveryProgressAssetPreview hasAnalysis /></Sample>
            <Sample label="Saved plan"><DiscoveryProgressAssetPreview hasAnalysis hasPlan /></Sample>
            <Sample label="Complete"><DiscoveryProgressAssetPreview hasAnalysis hasPlan done /></Sample>
            <Sample label="Failed"><DiscoveryProgressAssetPreview failed /></Sample>
          </div>
        </Section>
      </div>
    </Page>
  );
}
