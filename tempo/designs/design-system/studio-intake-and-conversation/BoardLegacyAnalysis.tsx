import { AnalysisLoadingScreenAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote } from "./Chrome";

export function BoardLegacyAnalysis() {
  return (
    <Page
      title="نمای بارگذاری تحلیل · legacy"
      description="AnalysisLoadingScreen یک نمایش تمام‌صفحهٔ مستقل است. در جریان فعلی، RoomRedesignPage از StudioDiscovery و HomaLoadingExperience استفاده می‌کند."
    >
      <ScopeNote title="کامپوننت بدون call site">
        این صفحه فقط برای نگهداری سورس نمایش داده می‌شود. stage و عکس به‌صورت fixture محلی داده شده‌اند و callback تلاش دوباره بی‌اثر است.
      </ScopeNote>
      <div className="min-h-[700px] overflow-hidden rounded-xl border border-border-subtle bg-surface-default">
        <AnalysisLoadingScreenAssetPreview />
      </div>
    </Page>
  );
}
