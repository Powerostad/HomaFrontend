import { ImageOff } from "lucide-react";
import { I18nextProvider } from "react-i18next";
import { AuthenticatedImage } from "../../../../src/components/figma/AuthenticatedImage";
import { ImageWithFallback } from "../../../../src/components/figma/ImageWithFallback";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Page, Surface } from "./Chrome";

const previewI18n = createPublicI18n();

export function ContentDataDebtBoard() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Page
        title="Design System Debt"
        description="ה־storyboards האחרים מציגים את מצב היעד. הלוח הזה מציג שינויי קוד שיכולים להביא אליו. הקוד הקיים במכוון לא שונה בסבב הזה."
      >
        <Surface title="وضعیت خطای بارگذاری تصویر در چند جزء تکرار شده است">
          <p className="text-sm leading-7 text-content-secondary">Placeholder تصویر بین ImageWithFallback و AuthenticatedImage با همان SVG داده‌محور تکرار شده، اما متن خطا و نحوهٔ fallback یکسان نیست. ImageWithFallback برای حالت خطا زمینهٔ خام gray دارد؛ AuthenticatedImage می‌تواند به fallbackSrc برگردد و در غیر این صورت همان placeholder را نشان دهد. OptimizedImage نیز شکست WebP را به فرمت اصلی برمی‌گرداند.</p>

          <div className="grid gap-4 xl:grid-cols-3">
            <section className="space-y-3 rounded-lg border-2 border-red-400 bg-surface-default p-4">
              <h3 className="text-sm font-semibold">پیش از پیشنهاد · ImageWithFallback</h3>
              <div className="aspect-[4/3] overflow-hidden rounded-md border border-border-subtle bg-surface-muted">
                <ImageWithFallback src="/images/design-system-missing-before.webp" alt="تصویر خراب برای نمایش placeholder فعلی" className="size-full object-cover" />
              </div>
              <code dir="ltr" className="text-xs text-content-secondary">ImageWithFallback.tsx:4, 32</code>
            </section>

            <section className="space-y-3 rounded-lg border-2 border-red-400 bg-surface-default p-4">
              <h3 className="text-sm font-semibold">پیش از پیشنهاد · AuthenticatedImage</h3>
              <div className="aspect-[4/3] overflow-hidden rounded-md border border-border-subtle bg-surface-muted">
                <AuthenticatedImage src="/images/design-system-missing-after.webp" alt="تصویر خراب برای نمایش placeholder فعلی" className="size-full object-cover" />
              </div>
              <code dir="ltr" className="text-xs text-content-secondary">AuthenticatedImage.tsx:4, 82</code>
            </section>

            <section className="space-y-3 rounded-lg border-2 border-emerald-600 bg-surface-default p-4">
              <h3 className="text-sm font-semibold">پیشنهاد · fallback مبتنی بر token</h3>
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-md border border-border-subtle bg-surface-muted text-content-secondary">
                <ImageOff className="size-6" aria-hidden="true" />
                <span className="text-sm">تصویر در دسترس نیست</span>
                <span className="text-[10px] uppercase tracking-wide">reimplemented for display</span>
              </div>
              <p className="text-xs leading-6 text-content-secondary">tile با توکن‌های سطح موجود بازسازی شده است و فقط پیشنهاد بصری را نشان می‌دهد؛ رفتار runtime همچنان متعلق به اجزای واقعی بالاست.</p>
            </section>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 rounded-md border border-border-subtle bg-surface-muted p-4 text-sm">
              <h3 className="font-semibold">Evidence</h3>
              <ul className="list-disc space-y-1 ps-5 text-content-secondary">
                <li><code dir="ltr">src/components/figma/ImageWithFallback.tsx:4</code> و <code dir="ltr">src/components/figma/AuthenticatedImage.tsx:4</code> یک error SVG یکسان تعریف می‌کنند.</li>
                <li><code dir="ltr">ImageWithFallback.tsx:32</code> و <code dir="ltr">AuthenticatedImage.tsx:82</code> هر دو از <code dir="ltr">bg-gray-100</code> برای حالت خطا استفاده می‌کنند.</li>
                <li><code dir="ltr">AuthenticatedImage.tsx:60–89</code> مسیر <code dir="ltr">fallbackSrc</code> دارد؛ <code dir="ltr">ImageWithFallback.tsx:29–39</code> خطا را با SVG ثابت نمایش می‌دهد.</li>
                <li><code dir="ltr">src/components/OptimizedImage.tsx:59–74</code> شکست WebP را به منبع اصلی برمی‌گرداند.</li>
              </ul>
            </div>
            <div className="space-y-2 rounded-md border border-border-subtle bg-surface-muted p-4 text-sm">
              <h3 className="font-semibold">Fix ·</h3>
              <p className="leading-7 text-content-secondary">هنگام تغییر بعدی در media API، یک placeholder خطای تصویر با توکن‌های سطح بسازید و برای سه ریشه قرارداد روشن ثبت کنید: fallbackSrc در URL نهایی ناموفق، خطای WebP در منبع اصلی ناموفق، و متن جایگزین محلی‌شده. این کارت فقط proposal است؛ هیچ تولیدی در این pass تغییر نکرده است.</p>
            </div>
          </div>
        </Surface>
      </Page>
    </I18nextProvider>
  );
}

export default ContentDataDebtBoard;
