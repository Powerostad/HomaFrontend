import { IntakeGuideAssetPreview } from "./AssetPreviews";
import { Page, Sample, Section, ScopeNote } from "./Chrome";

export function BoardGuidance() {
  return (
    <Page
      title="راهنما و انتخاب عکس"
      description="راهنمای فعلی داخل StudioHomeIntake است. IntakeGuide، PhotoTipsBottomSheet و BadPhotoWarning در HomaIntakeFlow قدیمی تعریف شده‌اند؛ تعاملاتشان محلی و بی‌اثر است."
    >
      <ScopeNote title="راهنمای پنج‌مرحله‌ای جداگانه مصرفی ندارد">
        IntakeGuide فعلاً call site ندارد. آن را برای نگهداری سورس نمایش می‌دهیم؛ مسیر فعال استودیو راهنمای عکس داخلی خودش را دارد.
      </ScopeNote>
      <Section title="IntakeGuide · legacy helper" note="برای مرور: بازکردن راهنما و تغییر انتخاب‌ها فقط state همین نمونه را به‌روز می‌کند.">
        <Sample label="IntakeGuide · local callbacks">
          <IntakeGuideAssetPreview />
        </Sample>
      </Section>
    </Page>
  );
}
