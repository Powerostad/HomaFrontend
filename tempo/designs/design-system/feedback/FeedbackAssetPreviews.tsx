import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { HomaLoader } from "../../../../src/components/HomaLoader";
import { ProgressScreen } from "../../../../src/components/ProgressScreen";
import { EmptyGallery } from "../../../../src/components/account/EmptyGallery";
import { InlineFeedbackWidget } from "../../../../src/components/InlineFeedbackWidget";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Image, RefreshCw } from "lucide-react";
import { StatePanel } from "../../../../src/components/ui/state-panel";

const previewI18n = createPublicI18n();
const steps = [
  { label: "درک فضا", subMessages: [{ text: "بررسی نور و ابعاد فضا...", delayMs: 0 }, { text: "تحلیل حال‌وهوای اتاق...", delayMs: 2000 }], estimatedSec: 8 },
  { label: "تطبیق محصول", subMessages: [{ text: "جایگذاری محصول در فضا...", delayMs: 0 }, { text: "تنظیم ابعاد و سایه‌زنی...", delayMs: 3000 }], estimatedSec: 10 },
  { label: "ساخت نتیجه", subMessages: [{ text: "رندر نهایی تصویر...", delayMs: 0 }, { text: "بهینه‌سازی کیفیت...", delayMs: 3000 }], estimatedSec: 8 },
];
const tips = ["نور طبیعی بهترین نتیجه را می‌دهد.", "عکس صاف‌تر، نتیجهٔ واقعی‌تری می‌سازد."];

export function HomaLoaderAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="relative min-h-[480px] transform-gpu overflow-hidden bg-white">
        <HomaLoader message="در حال آماده‌سازی فضای شما…" />
      </div>
    </I18nextProvider>
  );
}

export function ProgressScreenUploadPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div lang="fa" dir="rtl" className="relative flex min-h-[760px] w-full items-center justify-center overflow-hidden bg-surface-page">
        <ProgressScreen steps={steps} activeStepIndex={0} tips={tips} bgImage={null} uploadProgress={45} isUploading />
      </div>
    </I18nextProvider>
  );
}

export function ProgressScreenProcessingPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div lang="fa" dir="rtl" className="relative flex min-h-[760px] w-full items-center justify-center overflow-hidden bg-surface-page">
        <ProgressScreen
          steps={steps}
          activeStepIndex={1}
          tips={tips}
          bgImage={null}
          liveStatus="در حال تطبیق محصول با تصویر شما…"
        />
      </div>
    </I18nextProvider>
  );
}

export function EmptyGalleryAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <MemoryRouter initialEntries={["/account/gallery"]}>
        <div lang="fa" dir="rtl" className="w-full bg-surface-default">
          <EmptyGallery />
        </div>
      </MemoryRouter>
    </I18nextProvider>
  );
}

export function InlineFeedbackWidgetAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <fieldset disabled className="w-full min-w-0 border-0 p-0">
        <legend className="sr-only">نمونهٔ بازخورد غیرفعال برای پیشگیری از ارسال رأی</legend>
        <InlineFeedbackWidget flow="studio" sessionId="tempo-feedback-preview" />
      </fieldset>
    </I18nextProvider>
  );
}

export function EmptyStateAssetPreview() {
  return <StatePanel heading="h2" icon={Image} title="هنوز تصویری ذخیره نشده" description="پس از ساخت یک تصویر، آن را در اینجا خواهید دید." />;
}

export function ErrorStateAssetPreview() {
  return <StatePanel heading="h2" tone="error" icon={RefreshCw} title="محتوا بارگذاری نشد" description="درخواست ناموفق بود. دوباره تلاش کنید." />;
}
