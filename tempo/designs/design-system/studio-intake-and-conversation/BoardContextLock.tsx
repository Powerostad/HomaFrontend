import { ContextLockAssetPreview } from "./AssetPreviews";
import { Page, Sample, ScopeNote } from "./Chrome";

export function BoardContextLock() {
  return (
    <Page
      title="زمینهٔ ثابت استودیو"
      description="ContextLock نمایش نام پروژه و سبک هدف را در یک نوار محلی و بی‌تعامل نگه می‌دارد."
    >
      <ScopeNote title="قطعهٔ ایستا">
        ContextLock نیاز به دادهٔ پروژهٔ واقعی یا حساب ندارد. این نمونه از متن محلی استفاده می‌کند و تنها دو مقدار تعریف‌شده در props را نشان می‌دهد.
      </ScopeNote>
      <Sample label="ContextLock · mobile default">
        <div className="max-w-[720px] overflow-hidden rounded-xl border border-border-subtle bg-surface-page">
          <ContextLockAssetPreview />
        </div>
      </Sample>
    </Page>
  );
}
