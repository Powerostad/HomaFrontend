import { AuthenticatedImage } from "../../../../src/components/figma/AuthenticatedImage";
import { ImageWithFallback } from "../../../../src/components/figma/ImageWithFallback";
import { BeforeAfterSlider } from "../../../../src/components/BeforeAfterSlider";
import { LazySection } from "../../../../src/components/LazySection";
import { OptimizedImage } from "../../../../src/components/OptimizedImage";
import { ZoomParallax } from "../../../../src/components/ZoomParallax";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Page, Sample, Surface } from "./Chrome";

const previewI18n = createPublicI18n();

export function MediaPresentationBoard() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Page
        title="رسانه و ارائهٔ تصویر"
        description="نمونه‌های زیر مستقیماً از کامپوننت‌های تصاویر پروژه استفاده می‌کنند. OptimizedImage مسئول مسیرهای WebP و اولویت بارگذاری است؛ BeforeAfterSlider، LazySection و ZoomParallax رفتار تصویری ترکیب‌شده دارند."
      >
        <div className="grid gap-5 xl:grid-cols-2">
          <Surface title="مقایسهٔ قبل و بعد">
            <Sample label="BeforeAfterSlider · initialPosition 35">
              <div className="aspect-[4/3] w-full max-w-[500px] overflow-hidden rounded-lg">
                <BeforeAfterSlider
                  beforeImage="/images/prop/before.jpg"
                  afterImage="/images/prop/after.jpg"
                  beforeAlt="اتاق پیش از تغییر"
                  afterAlt="اتاق پس از تغییر"
                  label="مقایسهٔ فضای قبل و بعد"
                  initialPosition={35}
                />
              </div>
            </Sample>
            <p className="text-xs leading-6 text-content-secondary">برای دسترسی‌پذیری، ورودی range در کامپوننت واقعی تمام سطح تصویر را می‌پوشاند؛ با صفحه‌کلید هم می‌توان موقعیت را تغییر داد.</p>
          </Surface>

          <Surface title="اولویت و بارگذاری تصاویر">
            <div className="grid gap-4 sm:grid-cols-2">
              <Sample label="OptimizedImage · priority">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                  <OptimizedImage src="/images/prop/before.jpg" alt="اتاق پیش از تغییر" priority mobileVariant className="size-full object-cover" />
                </div>
              </Sample>
              <Sample label="OptimizedImage · lazy">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                  <OptimizedImage src="/images/prop/after.jpg" alt="اتاق پس از تغییر" lazy mobileVariant className="size-full object-cover" />
                </div>
              </Sample>
            </div>
            <p className="text-xs leading-6 text-content-secondary">local assetها از WebP و variant موبایل استفاده می‌کنند. URL دوردست و URL دارای query string بدون بازنویسی مسیر به img ساده می‌روند.</p>
          </Surface>

          <Surface title="قراردادهای نمایش تصویر">
            <div className="grid gap-4 md:grid-cols-2">
              <Sample label="ImageWithFallback">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-muted">
                  <ImageWithFallback src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" />
                </div>
              </Sample>
              <Sample label="AuthenticatedImage">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-muted">
                  <AuthenticatedImage src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" loading="lazy" />
                </div>
              </Sample>
            </div>
            <p className="text-xs leading-6 text-content-secondary">AuthenticatedImage یک wrapper سازگاری برای URL عمومی CDN یا URL امضاشده است؛ احراز هویت از طریق prop انجام نمی‌شود.</p>
          </Surface>

          <Surface title="بارگذاری نزدیک viewport">
            <Sample label="LazySection · rootMargin 200px">
              <LazySection className="w-full max-w-[400px]">
                <div className="aspect-[4/3] overflow-hidden rounded-lg">
                  <OptimizedImage src="/images/prop/before.jpg" alt="تصویری که پس از نزدیک شدن بارگذاری می‌شود" lazy className="size-full object-cover" />
                </div>
              </LazySection>
            </Sample>
          </Surface>

          <Surface title="قاب ترکیبی وابسته به اسکرول">
            <Sample label="ZoomParallax · 3 actual local image inputs">
              <div className="h-[560px] w-full overflow-hidden rounded-lg">
                <ZoomParallax images={[
                  { src: "/images/home-hero/living-before.webp", alt: "پذیرایی پیش از بازطراحی" },
                  { src: "/images/studio/preset-warm-living.webp", alt: "پالت گرم برای پذیرایی" },
                  { src: "/images/studio/preset-modern-living.webp", alt: "پالت مدرن برای پذیرایی" },
                ]} />
              </div>
            </Sample>
            <p className="text-xs leading-6 text-content-secondary">کامپوننت اصلی یک بخش ۲۰۰vh در موبایل و ۳۰۰vh در دسکتاپ می‌سازد و collage را با scrollYProgress متحرک می‌کند.</p>
          </Surface>
        </div>
      </Page>
    </I18nextProvider>
  );
}

export default MediaPresentationBoard;
