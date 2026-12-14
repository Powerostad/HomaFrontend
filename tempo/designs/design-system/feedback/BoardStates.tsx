import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { AlertCircle, Image, RefreshCw } from "lucide-react";
import { EmptyGallery } from "../../../../src/components/account/EmptyGallery";
import { Button } from "../../../../src/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "../../../../src/components/ui/alert";
import { StatePanel } from "../../../../src/components/ui/state-panel";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Page, Sample, Surface } from "./Chrome";

const previewI18n = createPublicI18n();

export default function BoardStates() {
  return (
    <Page
      title="اعلان‌ها و وضعیت محتوا"
      description="Alert برای پیام نزدیک به یک بخش از صفحه است. StatePanel برای وضعیتی است که محتوای اصلی صفحه را جایگزین می‌کند."
    >
      <div className="grid gap-5">
        <Surface title="Alert · پیام درون صفحه">
          <div className="grid gap-4">
            <Sample label="default"><Alert><AlertTitle>تغییرات ذخیره شد</AlertTitle><AlertDescription>آخرین ویرایش در حساب شما نگه‌داری شد.</AlertDescription></Alert></Sample>
            <Sample label="destructive"><Alert variant="destructive"><AlertCircle aria-hidden="true" /><AlertTitle>بارگذاری انجام نشد</AlertTitle><AlertDescription>اتصال را بررسی کنید و دوباره تلاش کنید.</AlertDescription></Alert></Sample>
          </div>
        </Surface>
        <Surface title="StatePanel · حالت‌های عمومی">
          <div className="grid gap-5 md:grid-cols-2">
            <Sample label="neutral"><StatePanel heading="h3" icon={Image} title="هنوز تصویری ذخیره نشده" description="وقتی تصویری بسازید، در اینجا دیده می‌شود." /></Sample>
            <Sample label="error"><StatePanel heading="h3" tone="error" icon={RefreshCw} title="محتوا بارگذاری نشد" description="درخواست ناموفق بود. دوباره تلاش کنید." actions={<Button variant="outline">تلاش دوباره</Button>} /></Sample>
          </div>
        </Surface>
        <Surface title="EmptyGallery · استفاده در صفحهٔ گالری">
          <I18nextProvider i18n={previewI18n}>
            <MemoryRouter initialEntries={["/account/gallery"]}>
              <EmptyGallery />
            </MemoryRouter>
          </I18nextProvider>
        </Surface>
      </div>
    </Page>
  );
}
