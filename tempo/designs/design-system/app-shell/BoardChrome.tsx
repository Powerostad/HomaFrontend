import { Footer } from "../../../../src/components/Footer";
import { PublicChromeHeader } from "../../../../src/seo/PublicChrome";
import { SSRFooter } from "../../../../src/components/seo/SSRFooter";
import { AppShellProviders } from "./AppShellProviders";

export function PublicChromePieces() {
  return (
    <AppShellProviders>
      <main lang="fa" dir="rtl" className="space-y-8 bg-surface-page p-8 text-content-primary">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">اجزای پوستهٔ عمومی</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">هدر عمومی از HeaderChrome واقعی استفاده می‌کند. Footer و SSRFooter هر دو پابرگ تولیدی‌اند؛ اولی برای SPA و دومی برای سند قابل crawl استفاده می‌شود.</p>
        </header>
        <section className="overflow-hidden rounded-xl border border-border-subtle bg-white">
          <h2 className="border-b border-border-subtle px-5 py-3 text-sm font-medium">PublicChromeHeader · controllers disabled</h2>
          <div className="h-28 px-5 pt-16 text-sm text-content-secondary" style={{ transform: "translateZ(0)" }}>
            <PublicChromeHeader />
            فضای اصلی صفحه
          </div>
        </section>
        <section className="grid gap-8 xl:grid-cols-2">
          <article className="overflow-hidden rounded-xl border border-border-subtle bg-white">
            <h2 className="border-b border-border-subtle px-5 py-3 text-sm font-medium">Footer · routed SPA</h2>
            <Footer />
          </article>
          <article className="overflow-hidden rounded-xl border border-border-subtle bg-white">
            <h2 className="border-b border-border-subtle px-5 py-3 text-sm font-medium">SSRFooter · public document</h2>
            <SSRFooter />
          </article>
        </section>
      </main>
    </AppShellProviders>
  );
}
