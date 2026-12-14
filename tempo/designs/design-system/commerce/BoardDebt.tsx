import { I18nextProvider } from "react-i18next";
import { GalleryProductCard } from "../../../../src/components/store/GalleryProductCard";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { cabinProduct } from "./fixtures";
import { Note, Page, Panel, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardDebt() {
  return (
    <Page
      title="Design System Debt"
      description="کاشی After با برچسب reimplemented for display فقط برای پیشنهاد بصری بازسازی شده است. The other storyboards on this canvas depict the target end-state. This one lists the code changes that get there. Prod is deliberately NOT touched in this pass."
    >
      <I18nextProvider i18n={previewI18n}>
        <Panel>
          <h2 className="text-lg font-semibold">قیمت نامشخص به صفر تبدیل می‌شود</h2>
          <ul className="grid gap-2 text-sm leading-6 text-content-secondary">
            <li><code dir="ltr">src/components/store/GalleryProductCard.tsx:58</code> — مقدار nullish برای price با صفر جایگزین و به formatter داده می‌شود.</li>
            <li><strong>Fix · </strong>برای price ناموجود، صفر نمایش ندهید؛ قیمت را حذف کنید یا حالت ناموجود را با متن روشن نشان دهید.</li>
          </ul>
          <div className="grid gap-4 md:grid-cols-2">
            <Sample title="Before · GalleryProductCard واقعی">
              <div className="w-64 rounded-lg border border-feedback-error p-3"><GalleryProductCard product={cabinProduct} /></div>
            </Sample>
            <Sample title="After · پیشنهاد نمایشی">
              <div className="w-64 rounded-lg border border-feedback-success p-3" aria-label="reimplemented for display">
                <div className="aspect-[4/5] overflow-hidden bg-surface-page">
                  <img src={cabinProduct.thumbnail} alt={cabinProduct.name} className="h-full w-full object-cover" />
                </div>
                <div className="pt-3">
                  <h3 className="line-clamp-1 text-sm font-medium text-content-primary">{cabinProduct.name}</h3>
                  <p className="mt-2 text-xs text-content-secondary">قیمت ثبت نشده</p>
                  <p className="mt-3 rounded bg-surface-muted px-2 py-1 text-[10px] text-content-muted">reimplemented for display · پیشنهاد، نه خروجی production</p>
                </div>
              </div>
            </Sample>
          </div>
        </Panel>
        <Note>همهٔ نمونه‌های دیگر این canvas از اجزای production استفاده می‌کنند. این after tile عمداً محلی است و فقط برای دیدن پیشنهاد نمایش داده می‌شود.</Note>
      </I18nextProvider>
    </Page>
  );
}
