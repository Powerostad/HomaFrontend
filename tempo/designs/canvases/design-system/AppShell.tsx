import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { SSRContextBar } from "../../../../src/components/seo/SSRContextBar";
import { PublicChromeHeader } from "../../../../src/seo/PublicChrome";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Gallery } from "./Chrome";

const previewI18n = createPublicI18n();

export function AppShell() {
  return (
    <Gallery title="پوستهٔ برنامه" description="سربرگ عمومی هما با پیوندهای اصلی و مسیر صفحه.">
      <I18nextProvider i18n={previewI18n}>
        <MemoryRouter>
          <div className="relative overflow-hidden rounded-md border border-border-subtle pt-16" style={{ transform: "translateZ(0)" }}>
            <PublicChromeHeader />
            <SSRContextBar items={[{ label: "خانه", href: "/" }, { label: "فروشگاه‌ها" }]} />
          </div>
        </MemoryRouter>
      </I18nextProvider>
    </Gallery>
  );
}
