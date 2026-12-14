import { Logo } from "../../../../src/components/Logo";
import { PublicChromeHeader } from "../../../../src/seo/PublicChrome";
import { AppShellProviders } from "./AppShellProviders";

export function AppShellDebt() {
  return (
    <AppShellProviders>
      <main lang="fa" dir="rtl" className="min-h-full space-y-6 bg-surface-page p-8 text-content-primary">
        <header className="space-y-3 border-b border-border-subtle pb-6">
          <h1 className="text-3xl font-bold">Design System Debt</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">شواهد و پیشنهادهای مربوط به اجزای پوستهٔ برنامه.</p>
        </header>
        <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-default p-6">
          <h2 className="text-lg font-semibold">نشان نوشتاری در چند پیاده‌سازی تکرار شده است</h2>
          <ul className="space-y-2 text-sm leading-7 text-content-secondary">
            <li>صفحهٔ خانه و منوی آن نشان خود را در <code dir="ltr">src/components/HomeNavigation.tsx:29</code> و <code dir="ltr">:41</code> می‌سازند.</li>
            <li>سربرگ عمومی سبک نوشتاری دیگری را در <code dir="ltr">src/seo/PublicChrome.tsx:36</code> تعریف می‌کند.</li>
            <li>بارگذار از جزء Logo در <code dir="ltr">src/components/HomaLoader.tsx:23</code> استفاده می‌کند.</li>
          </ul>
          <p className="text-sm leading-7">پیشنهاد · قراردادهای نوشتاری سربرگ و بارگذار را در سطح Logo مشخص کنید و پیش از استفادهٔ مشترک، ابعاد و فاصلهٔ حروف فعلی هر جایگاه را مقایسه کنید.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-lg border border-feedback-warning bg-surface-page">
              <h3 className="p-3 text-sm font-medium">سربرگ عمومی · نشان اختصاصی</h3>
              <div className="h-16" style={{ transform: "translateZ(0)" }}><PublicChromeHeader /></div>
            </div>
            <div className="flex flex-col gap-3 rounded-lg border border-feedback-success bg-surface-page p-3">
              <h3 className="text-sm font-medium">جزء مشترک · Logo فعلی به‌عنوان پایه</h3>
              <div className="grid min-h-16 place-items-center"><Logo color="black" /></div>
            </div>
          </div>
        </section>
      </main>
    </AppShellProviders>
  );
}
