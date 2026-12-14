import { I18nextProvider } from "react-i18next";
import { GalleryProductCard } from "../../../../src/components/store/GalleryProductCard";
import { ProductChip } from "../../../../src/components/ProductChip";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { cabinProduct } from "./fixtures";
import { Note, Page, Panel, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardTiles() {
  return (
    <Page
      title="کاشی‌های محصول"
      description="ProductChip و GalleryProductCard دو خروجی واقعی در لایهٔ اشتراک محصول‌اند. ProductChip در حالت فشرده و کامل نمایش داده می‌شود؛ GalleryProductCard در پوشهٔ store قرار دارد و فعلاً call site فعالی ندارد."
    >
      <I18nextProvider i18n={previewI18n}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel>
            <Sample title="ProductChip · فشرده">
              <ProductChip product={cabinProduct} compact onShowDetails={() => {}} />
            </Sample>
            <Sample title="ProductChip · کامل">
              <ProductChip product={cabinProduct} onShowDetails={() => {}} />
            </Sample>
          </Panel>
          <Panel>
            <Sample title="GalleryProductCard · محصول از گالری">
              <div className="w-64">
                <GalleryProductCard product={cabinProduct} />
              </div>
            </Sample>
            <Note>قیمت fixture محصول خالی است؛ GalleryProductCard در حال حاضر مقدار خالی را به صفر تبدیل می‌کند. این مورد در Design System Debt ثبت شده است.</Note>
          </Panel>
        </div>
        <Panel>
          <Sample title="نمونه‌های نیازمند منبع زنده یا تعامل بیرونی">
            <ul className="grid gap-3 text-sm leading-6 text-content-secondary">
              <li><code dir="ltr">ProductSocialGallery</code> در mount گالری را از API می‌گیرد؛ fixture تزریقی ندارد و در این canvas اجرا نشده است.</li>
              <li><code dir="ltr">BuyButton</code> در mount درخواست POST برای tracking URL می‌فرستد؛ برای جلوگیری از نوشتن رویداد، اجرا نشده است.</li>
              <li><code dir="ltr">TrustSeal</code> تصویر را از دامنهٔ enamad دریافت می‌کند؛ برای جلوگیری از درخواست بیرونی اجرا نشده است.</li>
            </ul>
          </Sample>
        </Panel>
      </I18nextProvider>
    </Page>
  );
}
