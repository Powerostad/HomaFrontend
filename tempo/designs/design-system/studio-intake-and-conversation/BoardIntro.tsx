import { PhotoReviewContextAssetPreview } from "./AssetPreviews";
import { Page, Sample, Section, ScopeNote } from "./Chrome";

export function BoardIntro() {
  return (
    <Page
      title="ورود به استودیو و گفتگو"
      description="عکس و خواسته‌های اتاق تا شناخت فضا و ادامهٔ اصلاح‌ها در گفتگوی هما. صفحهٔ فعال استودیو به providerهای خود برنامه وابسته است؛ اینجا اجزای intake و گفتگو با fixtureهای محلی دیده می‌شوند."
    >
      <div className="grid grid-cols-3 gap-3">
        {[
          ["ورود فعال", "StudioHomeIntake در مسیر /studio"],
          ["روند طراحی", "StudioDiscovery در RoomRedesignPage"],
          ["گفتگو", "ConversationPanel در پنل گفتگوی استودیو"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-border-subtle bg-surface-default p-4">
            <p className="text-xs text-content-secondary">{label}</p>
            <p className="mt-2 text-sm font-medium leading-6">{value}</p>
          </div>
        ))}
      </div>
      <ScopeNote title="مرز نمونهٔ محلی">
        مسیر فعلی /studio در این بوم mount نمی‌شود؛ نمونهٔ عکس و زمینه از صفحهٔ قدیمیِ مرور intake است. فایل‌ها، انتخاب‌ها و پیام‌ها محلی می‌مانند و هیچ حساب، اعتبار یا تحلیل واقعی به کار نمی‌رود.
      </ScopeNote>
      <Section title="عکس و زمینهٔ اتاق" note="PhotoReviewContextScreen یک صفحهٔ واقعی از intake قدیمی است؛ وضعیت و ارسال طراحی را در برنامهٔ مالک نگه دار.">
        <Sample label="PhotoReviewContextScreen · local room fixture">
          <div className="max-w-[1080px] overflow-hidden rounded-xl border border-border-subtle bg-surface-page">
            <PhotoReviewContextAssetPreview />
          </div>
        </Sample>
      </Section>
    </Page>
  );
}
