import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { AuthenticatedImage } from "../../../../src/components/figma/AuthenticatedImage";
import { ImageWithFallback } from "../../../../src/components/figma/ImageWithFallback";
import { BeforeAfterSlider } from "../../../../src/components/BeforeAfterSlider";
import { LazySection } from "../../../../src/components/LazySection";
import { OptimizedImage } from "../../../../src/components/OptimizedImage";
import { ZoomParallax } from "../../../../src/components/ZoomParallax";

const previewI18n = createPublicI18n();

export function BeforeAfterSliderPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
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
    </I18nextProvider>
  );
}

export function OptimizedImagePreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="aspect-[4/3] w-full max-w-[400px] overflow-hidden rounded-lg">
        <OptimizedImage src="/images/prop/before.jpg" alt="اتاق پیش از تغییر" lazy mobileVariant className="size-full object-cover" />
      </div>
    </I18nextProvider>
  );
}

export function ImageWithFallbackPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="aspect-[4/3] w-full max-w-[400px] overflow-hidden rounded-lg bg-surface-muted">
        <ImageWithFallback src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" />
      </div>
    </I18nextProvider>
  );
}

export function AuthenticatedImagePreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="aspect-[4/3] w-full max-w-[400px] overflow-hidden rounded-lg bg-surface-muted">
        <AuthenticatedImage src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" loading="lazy" />
      </div>
    </I18nextProvider>
  );
}

export function LazySectionPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <LazySection className="w-full max-w-[400px]">
        <div className="aspect-[4/3] overflow-hidden rounded-lg">
          <OptimizedImage src="/images/prop/before.jpg" alt="تصویری که پس از نزدیک شدن بارگذاری می‌شود" lazy className="size-full object-cover" />
        </div>
      </LazySection>
    </I18nextProvider>
  );
}

export function ZoomParallaxPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="h-[560px] overflow-hidden rounded-lg">
        <ZoomParallax images={[
          { src: "/images/home-hero/living-before.webp", alt: "پذیرایی پیش از بازطراحی" },
          { src: "/images/studio/preset-warm-living.webp", alt: "پالت گرم برای پذیرایی" },
          { src: "/images/studio/preset-modern-living.webp", alt: "پالت مدرن برای پذیرایی" },
        ]} />
      </div>
    </I18nextProvider>
  );
}
