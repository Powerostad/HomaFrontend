import { PhotoTipsBottomSheetAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote } from "./Chrome";

export function BoardPhotoTips() {
  return (
    <Page
      title="راهنمای عکس · legacy"
      description="PhotoTipsBottomSheet در سورس HomaIntakeFlow باقی مانده است. این sheet واقعی نمایش داده می‌شود تا متن و ساختار فعلی آن قابل بازبینی باشد."
    >
      <ScopeNote title="وضعیت اتصال">
        HomaIntakeFlow در حال حاضر call site ندارد. مسیر فعال /studio راهنمای عکس را در StudioHomeIntake نگه می‌دارد.
      </ScopeNote>
      <div className="min-h-[700px] rounded-xl border border-border-subtle bg-surface-page p-6">
        <PhotoTipsBottomSheetAssetPreview />
      </div>
    </Page>
  );
}
