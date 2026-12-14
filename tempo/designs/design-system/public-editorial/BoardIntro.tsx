import type { CSSProperties } from "react";
import { AudienceNavigationPreview } from "./Previews";
import { Note, Page, Panel, Source } from "./Chrome";

export default function EditorialIntro({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page
      title="رابط عمومی و تحریریه"
      description="مرجع بخش‌های واقعی صفحهٔ خانه و میزبان، مسیرهای پاسخ و سند عمومی، و مجله. پوستهٔ سراسری در canvas مربوط به App Shell می‌ماند؛ اینجا بدنه‌های عمومی را می‌بینیم."
      className={className ?? "w-[960px]"}
      style={style}
    >
      <Panel title="ترکیب‌های فعال">
        <ul className="space-y-3 text-sm leading-7 text-content-secondary">
          <li><strong className="text-content-primary">خانه:</strong> <Source>src/pages/ProductLanding/PublicPage.tsx:11-16</Source> ترکیب واقعی <Source>HomeScrollExperience</Source> و <Source>HomePricing</Source> را می‌دهد؛ مسیر در <Source>src/App.tsx:75-77</Source> ثبت شده است.</li>
          <li><strong className="text-content-primary">میزبان‌ها:</strong> <Source>src/pages/ProductLanding/HostsLandingContent.tsx:10-28</Source> محتوای مستقل است؛ صفحهٔ مسیر در <Source>src/pages/ProductLanding/HostsPage.tsx:7-12</Source> هدر و فوتر را می‌گیرد.</li>
          <li><strong className="text-content-primary">مجله:</strong> <Source>src/blog/BlogView.tsx:49-62</Source> آرشیو و مقاله را بر اساس داده رندر می‌کند؛ <Source>BlogPage</Source> همین ریشه را در SPA و renderer سرور مصرف می‌کند.</li>
          <li><strong className="text-content-primary">اسناد عمومی:</strong> <Source>InformationPage</Source> سه سند را با یک قالب می‌سازد و <Source>FAQPage</Source> هم حالت SPA و هم <Source>staticDocument</Source> دارد.</li>
        </ul>
      </Panel>

      <div className="grid grid-cols-2 gap-4">
        <Panel title="صفحهٔ خانهٔ فعلی">
          <p className="text-sm leading-7 text-content-secondary">گالری عکس، روایت تصمیم خرید، نمونهٔ طراحی/خرید، story عکاسی‌شده، انتخاب‌های طراحی، اکسسوری‌ها و FAQ در <Source>HomeScrollExperience</Source> هستند. جزئیات رندر در storyboardهای بعدی دیده می‌شوند.</p>
          <Source>src/pages/ProductLanding/components/HomeScrollExperience.tsx:57-96</Source>
        </Panel>
        <Panel title="مسیر میزبان">
          <p className="text-sm leading-7 text-content-secondary">ناوبری مقصدها، عکس اتاق، اهداف میزبان و انتخاب فضا با کامپوننت‌های واقعی نشان داده می‌شوند؛ هدر/فوتر اصلی و رسانهٔ عمومی declaration جداگانه نمی‌گیرند.</p>
          <Source>src/pages/ProductLanding/HostsLandingContent.tsx:5-26</Source>
        </Panel>
      </div>

      <Panel title="نمونهٔ زنده · ناوبری مخاطب میزبان">
        <AudienceNavigationPreview className="homa-homepage w-full bg-surface-page p-5" host />
        <Source>src/pages/ProductLanding/HostsLandingContent.tsx:16</Source>
      </Panel>

      <Panel title="مرزهای مالکیت">
        <ul className="space-y-2 text-sm leading-7 text-content-secondary">
          <li>هدر، منوی سراسری و فوتر در App Shell قرار دارند. صفحات سند و مجله ممکن است قاب standalone خودشان را داخل همان کامپوننت صفحه نگه دارند؛ این canvas برای آن‌ها asset جداگانهٔ chrome نمی‌سازد.</li>
          <li><Source>BeforeAfterSlider</Source> و اجزای عمومی تصویر در Content and Data می‌مانند. صفحهٔ خانه و میزبان فقط با آن‌ها compose می‌شوند.</li>
          <li>تمام تصاویر نمایش‌داده‌شده از مسیرهای واقعی پروژه می‌آیند؛ این board هیچ تصویری تولید یا بازطراحی نمی‌کند.</li>
        </ul>
      </Panel>

      <Note>
        <strong>خارج از assetهای فعال:</strong> مسیر runtime خانه در <Source>src/App.tsx:75-77</Source> به <Source>ProductLandingContent</Source> می‌رسد؛ <Source>HomeStudioCost</Source> از <Source>src/pages/ProductLanding/components/HomeStudioPath.tsx:4</Source> فراخوانی زنده ندارد و قیمت فعلی در <Source>HomePricing</Source> است. exportهای یک‌مسیره‌ای که به مسیر فعال وارد نمی‌شوند: <Source>HomeIntro.tsx:4</Source>، <Source>HomeDetails.tsx:7</Source>، <Source>HomeRedesign.tsx:14</Source>، <Source>PricingSection.tsx:17</Source>، <Source>HomeJournal.tsx:5</Source>، <Source>HomeJourney.tsx:8</Source>، <Source>HomePreserve.tsx:7</Source>، <Source>HomeShopping.tsx:15</Source>، <Source>HomeStudioShopping.tsx:7</Source>، <Source>FinalCTA.tsx:4</Source>، <Source>OutputShowcase.tsx:24</Source>، <Source>ComparisonSection.tsx:27</Source> و <Source>ShoppingPropSection.tsx:10</Source>. در <Source>TrustBar.tsx:1-2</Source> و <Source>InspirationSection.tsx:63,72</Source> خروجی <Source>null</Source> است؛ این‌ها به‌عنوان رابط واقعی عرضه نمی‌شوند.
      </Note>
    </Page>
  );
}
