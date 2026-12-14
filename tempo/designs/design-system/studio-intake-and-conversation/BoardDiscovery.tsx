import { StudioDiscoveryAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote } from "./Chrome";

export function BoardDiscovery() {
  return (
    <Page
      title="شناخت فضا و بارگذاری"
      description="StudioDiscovery و HomaLoadingExperience مسیر جاری تحلیل را می‌سازند. نمونه با نبودن session، عکس شخصی، طرح، اعتبار و نتیجه تنظیم شده است؛ تصاویر مقایسه از فایل‌های نمونهٔ محلی خود کامپوننت می‌آیند."
    >
      <ScopeNote title="هیچ پردازشی شروع نمی‌شود">
        sessionId، originalImage، plan و نتیجه خالی هستند. callbackهای retry، complete، new و discuss بی‌اثرند. زمان‌بندی‌های نمایشی فقط state محلی LoadingExperience را عوض می‌کنند.
      </ScopeNote>
      <div className="min-h-[900px] overflow-hidden rounded-xl border border-border-subtle bg-surface-default">
        <StudioDiscoveryAssetPreview />
      </div>
    </Page>
  );
}
