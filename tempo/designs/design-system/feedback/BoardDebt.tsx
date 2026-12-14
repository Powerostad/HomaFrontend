import { Page, Sample, Surface } from "./Chrome";
import { InlineFeedbackWidgetAssetPreview } from "./FeedbackAssetPreviews";

export default function BoardDebt() {
  return (
    <Page
      title="Design System Debt"
      description="دو یافتهٔ محدود و قابل‌ردیابی برای خانوادهٔ بازخورد. این صفحه تفکیک می‌کند چه چیزی بهبود طراحی می‌خواهد و چه چیزی صرفاً مرز امن پیش‌نمایش است."
    >
      <div className="grid gap-5">
        <Surface title="موضوع باز برای پیگیری">
          <Sample label="Toaster · theme is fixed to light">
            <article className="w-full rounded-md border border-feedback-warning/30 bg-feedback-warning/5 p-5">
              <div className="flex items-start gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-feedback-warning">Debt · پیگیری طراحی</span>
                  <h3 className="font-semibold">تم اعلان ثابت است</h3>
                  <p className="text-sm leading-7 text-content-secondary">wrapper فعلی تم Sonner را روی light تنظیم می‌کند. خود فایل این انتخاب را با TODO مشخص کرده؛ وقتی برنامه حالت تیره یا تم قابل‌انتخاب داشته باشد، اعلان‌ها باید از همان منبع تم پیروی کنند.</p>
                  <p dir="ltr" className="text-xs text-content-secondary">src/components/ui/sonner.tsx:6–14</p>
                </div>
              </div>
            </article>
          </Sample>
        </Surface>
        <Surface title="مرز امن پیش‌نمایش · InlineFeedbackWidget">
          <Sample label="InlineFeedbackWidget · controls disabled">
            <article className="w-full rounded-md border border-border-subtle bg-surface-muted p-5">
              <div className="flex items-start gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-content-secondary">Preview boundary · مرز پیش‌نمایش</span>
                  <h3 className="font-semibold">نمونهٔ واقعی، با انتخاب غیرفعال</h3>
                  <p className="text-sm leading-7 text-content-secondary">widget به‌صورت واقعی با شناسهٔ ساختگی Studio رندر می‌شود، اما fieldset والد آن غیرفعال است تا هیچ رأیی ارسال نشود. در محصول، فقط شناسهٔ واقعی نتیجه را بدهید و این قاب ایمنی مخصوص کاتالوگ را نگه ندارید.</p>
                  <p dir="ltr" className="text-xs leading-6 text-content-secondary">src/components/InlineFeedbackWidget.tsx:50–68 · src/pages/TryOn/ResultPage.tsx:488 · src/pages/Studio/result/StudioResultView.tsx:381</p>
                </div>
              </div>
              <div className="mt-4 rounded-md bg-surface-default px-5">
                <InlineFeedbackWidgetAssetPreview />
              </div>
            </article>
          </Sample>
        </Surface>
        <p className="text-sm leading-7 text-content-secondary">پیش‌نمایش Toaster نیز کرش کرد: canvas host گزارش داد «Cannot read properties of null (reading 'useState')». طبق راهنمای Canvas، تشخیص اجرا ثبت شد؛ هیچ جایگزین تقلیدی در این صفحه قرار نگرفته است.</p>
      </div>
    </Page>
  );
}
