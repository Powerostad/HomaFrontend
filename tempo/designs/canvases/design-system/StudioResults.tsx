import { I18nextProvider } from "react-i18next";
import { ImpactProgressCard } from "../../../../src/pages/Studio/result/ImpactProgressCard";
import { createPublicI18n } from "../../../../src/seo/i18n";
import "../../../../src/pages/Studio/result/studio-result.css";
import { Gallery } from "./Chrome";

const previewI18n = createPublicI18n();

export function StudioResults() {
  return (
    <Gallery title="نتایج استودیو" description="کارت پیشرفت، تعداد پیشنهادهای انتخاب‌شده برای طرح را نمایش می‌دهد.">
      <I18nextProvider i18n={previewI18n}>
        <ImpactProgressCard acceptedCount={1} totalCount={2} />
      </I18nextProvider>
    </Gallery>
  );
}
