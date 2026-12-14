import { I18nextProvider } from "react-i18next";
import { AudienceNavigation } from "../../../../src/pages/ProductLanding/components/AudienceNavigation";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Gallery, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function Editorial() {
  return (
    <Gallery title="صفحات عمومی" description="ناوبری بین مسیرهای خانه و میزبان‌ها در صفحات عمومی هما.">
      <I18nextProvider i18n={previewI18n}>
        <div className="space-y-5">
          <Sample label="AudienceNavigation · Home"><AudienceNavigation /></Sample>
          <Sample label="AudienceNavigation · Hosts"><AudienceNavigation host /></Sample>
        </div>
      </I18nextProvider>
    </Gallery>
  );
}
