import type { CSSProperties, ReactNode } from "react";
import { HomeFaqPreview, FAQPagePreview } from "./Previews";
import { Note, Page, Panel, Source } from "./Chrome";

function Tile({ tone, label, children }: { tone: "remove" | "target"; label: string; children: ReactNode }) {
  const border = tone === "target" ? "border-emerald-500/60" : "border-red-500/60";
  return <div className={`min-w-0 overflow-hidden rounded-xl border ${border} bg-surface-default p-3`}><p className="mb-3 text-xs text-content-secondary">{label}</p>{children}</div>;
}

export default function EditorialDebt({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page
      title="بدهی سیستم طراحی · رابط عمومی"
      description="بخش‌های دیگر این canvas وضعیت فعلی را با کامپوننت واقعی نمایش می‌دهند. اینجا شواهد و یک جهت پیشنهادی ثبت شده است؛ کد محصول عمداً تغییر نمی‌کند."
      className={className ?? "w-[1180px]"}
      style={style}
    >
      <Panel title="FAQ عمومی در سه renderer با الگوهای متفاوت نمایش داده می‌شود">
        <ul className="space-y-2 text-sm leading-7 text-content-secondary">
          <li><Source>src/pages/ProductLanding/components/HomeFaq.tsx:5-14</Source> پرسش خانه را با <Source>&lt;details&gt;</Source> رندر می‌کند.</li>
          <li><Source>src/pages/FAQ/Page.tsx:51-87</Source> FAQ را با button، motion و state محلی می‌سازد.</li>
          <li><Source>src/pages/PublicSeoPages.tsx:252-305</Source> یک <Source>SeoFaq</Source> جداگانه با state و markup تکراری دارد؛ route آن در <Source>src/pages/PublicSeoPages.tsx:491-494</Source> انتخاب می‌شود.</li>
        </ul>
        <p className="text-sm leading-7"><strong>پیشنهاد ·</strong> هنگام تغییر بعدی، semantics و disclosure را به یک الگوی عمومی هم‌راستا کنید؛ متن، route، header/footer و سیاست animation را در صاحبان فعلی نگه دارید. نمونهٔ native <Source>HomeFaq</Source> فقط جهت پیشنهادی است و تغییر محصول انجام نشده است.</p>
        <div className="grid grid-cols-2 gap-3">
          <Tile tone="remove" label="FAQPage · پیاده‌سازی فعلی"><FAQPagePreview className="h-[420px] w-full overflow-hidden" /></Tile>
          <Tile tone="target" label="HomeFaq · جهت پیشنهادی"><HomeFaqPreview className="h-[420px] w-full overflow-hidden" /></Tile>
        </div>
      </Panel>

      <Panel title="مرجع مصرف؛ export به‌تنهایی به‌معنی asset فعال نیست">
        <p className="text-sm leading-7 text-content-secondary">خانهٔ runtime از <Source>ProductLandingContent</Source> به <Source>HomeScrollExperience</Source> و <Source>HomePricing</Source> می‌رسد. بنابراین exportهای قدیمی در صفحهٔ scope ثبت شدند، اما برای ساخت نمونهٔ فعال به‌عنوان asset معرفی نشدند.</p>
        <Source>src/pages/ProductLanding/PublicPage.tsx:11-16 · src/pages/ProductLanding/components/HomeScrollExperience.tsx:64-96</Source>
      </Panel>

      <Note><strong>یادآوری:</strong> <Source>HomeStudioCost</Source>، صفحهٔ قدیمی <Source>PricingSection</Source> و خروجی‌های null در scope board با evidence آمده‌اند؛ این canvas از آن‌ها رفتار یا پیشنهاد قابل‌استفاده نمی‌سازد.</Note>
    </Page>
  );
}
