import {
  GoalChipsAssetPreview,
  LegacyHomaIntakeFlowAssetPreview,
  OptionalUserNoteAssetPreview,
  PhotoIntakeScreenAssetPreview,
  PhotoPickerAssetPreview,
  PhotoReviewContextAssetPreview,
  RoomTypeSelectorAssetPreview,
} from "./AssetPreviews";
import { Page, Sample, Section, ScopeNote } from "./Chrome";

export function BoardIntake() {
  return (
    <Page
      title="عکس و زمینهٔ طراحی"
      description="اجزای واقعی انتخاب عکس، مرور اتاق، هدف‌ها و یادداشت. این صفحه‌های جداگانه متعلق به intake قدیمی‌اند و در بخش دامنه به‌عنوان مسیر بدون فراخوان ثبت شده‌اند؛ مسیر فعال /studio به wrapperهای اپ وابسته است."
    >
      <ScopeNote title="فایل عکس محلی است">
        دکمه‌های انتخاب عکس فقط chooser سیستم را باز می‌کنند. callback نمونه خالی است؛ هیچ فایل به API یا ابزار طراحی ارسال نمی‌شود.
      </ScopeNote>
      <Section title="ورود عکس · کامپوننت‌های مسیر قدیمی" note="PhotoIntakeScreen و PhotoPicker واقعی‌اند؛ HomaIntakeFlow تنها مصرف‌کنندهٔ فعلی این صفحه در سورس است و مسیر جاری آن را mount نمی‌کند.">
        <div className="grid grid-cols-2 gap-6">
          <Sample label="PhotoIntakeScreen · blank state">
            <div className="mx-auto max-w-[520px] overflow-hidden rounded-xl border border-border-subtle"><PhotoIntakeScreenAssetPreview /></div>
          </Sample>
          <Sample label="PhotoPicker · safe local trigger">
            <PhotoPickerAssetPreview />
          </Sample>
        </div>
      </Section>
      <Section title="مرور عکس، اتاق و خواسته‌ها" note="عکس از /public/images/studio/example-good.webp است؛ room type و goals از intakeTypes.ts می‌آیند. تمام تغییرها در state همین پیش‌نمایش می‌مانند.">
        <div className="grid grid-cols-2 gap-6">
          <Sample label="PhotoReviewContextScreen · complete fixture">
            <div className="max-h-[980px] overflow-auto rounded-xl border border-border-subtle bg-surface-page"><PhotoReviewContextAssetPreview /></div>
          </Sample>
          <div className="space-y-5">
            <Sample label="RoomTypeSelector · ROOM_TYPES">
              <RoomTypeSelectorAssetPreview />
            </Sample>
            <Sample label="GoalChips · GOALS">
              <GoalChipsAssetPreview />
            </Sample>
            <Sample label="OptionalUserNoteInput · editable local note">
              <OptionalUserNoteAssetPreview />
            </Sample>
          </div>
        </div>
      </Section>
      <Section title="HomaIntakeFlow · legacy composition" note="این flow در app routeهای فعلی mount نمی‌شود؛ فایل و انتخاب‌ها صرفاً محلی‌اند و onStartAnalysis بی‌اثر است.">
        <div className="mx-auto max-w-[520px] overflow-hidden rounded-xl border border-border-subtle">
          <LegacyHomaIntakeFlowAssetPreview />
        </div>
      </Section>
    </Page>
  );
}
