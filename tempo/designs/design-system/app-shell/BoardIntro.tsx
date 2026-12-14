import { HomeNavigation } from "../../../../src/components/HomeNavigation";
import { PublicChromeHeader } from "../../../../src/seo/PublicChrome";
import { AppShellProviders } from "./AppShellProviders";

export function AppShellIntro() {
  return (
    <AppShellProviders>
      <main lang="fa" dir="rtl" className="min-h-full space-y-6 bg-surface-page p-8 text-content-primary">
        <header className="space-y-3 border-b border-border-subtle pb-6">
          <p className="text-xs font-medium text-content-secondary">هما · سیستم طراحی</p>
          <h1 className="text-3xl font-bold">پوستهٔ برنامه</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">
            قاب‌های دسکتاپ و موبایل از ترکیب تولیدی صفحهٔ خانه و سند پرسش‌های متداول استفاده می‌کنند.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-default p-5">
            <h2 className="font-semibold">ناوبری صفحهٔ خانه</h2>
            <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-page" style={{ transform: "translateZ(0)" }}>
              <HomeNavigation />
              <div className="min-h-28" />
            </div>
            <p className="text-sm leading-6 text-content-secondary">منو در چهار عرض بررسی شد و با کلید Escape بسته می‌شود.</p>
            <p className="text-xs text-content-secondary" dir="ltr">SeoProductLandingPage · HomeNavigation · Footer</p>
          </section>
          <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-default p-5">
            <h2 className="font-semibold">سربرگ سند عمومی</h2>
            <div className="h-28 overflow-hidden rounded-xl border border-border-subtle bg-surface-page" style={{ transform: "translateZ(0)" }}>
              <PublicChromeHeader />
            </div>
            <p className="text-sm leading-6 text-content-secondary">صفحهٔ پرسش‌های متداول از پوستهٔ عمومی و پابرگ مشترک استفاده می‌کند.</p>
            <p className="text-xs text-content-secondary" dir="ltr">FAQPage (staticDocument) · PublicChromeHeader · Footer</p>
          </section>
        </div>

        <section className="space-y-3 rounded-2xl border border-border-subtle bg-surface-default p-5">
          <h2 className="font-semibold">پوستهٔ برنامه و مرز پیش‌نمایش</h2>
          <p className="text-sm leading-7 text-content-secondary">
            Layout محتوای مسیر، اعلان‌ها و BasketSheet را نگه می‌دارد. Header و UnifiedMenu به وضعیت حساب وابسته‌اند و BasketProvider هنگام بارگذاری سبد مهمان را از سرویس می‌خواند.
          </p>
          <p className="text-sm leading-7 text-content-secondary">
            قاب‌های Sidebar حالت باز و بستهٔ جزء عمومی را نشان می‌دهند. پیوندهای عمومی و منوی صفحهٔ خانه در قاب‌های ترکیبی قابل بررسی‌اند.
          </p>
          <p className="text-xs text-content-secondary" dir="ltr">src/App.tsx · src/layout/Layout.tsx · src/context/BasketContext.tsx</p>
        </section>
      </main>
    </AppShellProviders>
  );
}
