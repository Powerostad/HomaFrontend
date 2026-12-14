import { BadPhotoWarningAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote } from "./Chrome";

export function BoardBadPhotoWarning() {
  return (
    <Page
      title="هشدار عکس · legacy"
      description="BadPhotoWarning در HomaIntakeFlow قرار دارد و ادامه یا انتخاب دوبارهٔ عکس را به callbackهای والد می‌سپارد."
    >
      <ScopeNote title="بدون ثبت یا بارگذاری">
        HomaIntakeFlow در مسیرهای فعلی mount نمی‌شود؛ دکمه‌های نمونه callback خالی دارند و هیچ درخواست شروع نمی‌کنند.
      </ScopeNote>
      <div className="min-h-[700px] rounded-xl border border-border-subtle bg-surface-page p-6">
        <BadPhotoWarningAssetPreview />
      </div>
    </Page>
  );
}
