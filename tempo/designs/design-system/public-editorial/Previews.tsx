import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { ProductLandingContent } from "../../../../src/pages/ProductLanding/PublicPage";
import { HomeScrollExperience } from "../../../../src/pages/ProductLanding/components/HomeScrollExperience";
import { HomeHero } from "../../../../src/pages/ProductLanding/components/HomeHero";
import { HomeBeforeBuying } from "../../../../src/pages/ProductLanding/components/HomeBeforeBuying";
import { HomeStudioExample } from "../../../../src/pages/ProductLanding/components/HomeStudioExample";
import { HomeDesignChoices } from "../../../../src/pages/ProductLanding/components/HomeDesignChoices";
import { HomeAccessories } from "../../../../src/pages/ProductLanding/components/HomeAccessories";
import { HomeFaq } from "../../../../src/pages/ProductLanding/components/HomeFaq";
import { HomePricing } from "../../../../src/pages/ProductLanding/components/HomePricing";
import { HostsLandingContent } from "../../../../src/pages/ProductLanding/HostsLandingContent";
import { AudienceNavigation } from "../../../../src/pages/ProductLanding/components/AudienceNavigation";
import { RoomEntrySection } from "../../../../src/pages/ProductLanding/components/RoomEntrySection";
import { StylePhoto } from "../../../../src/pages/RoomRedesign/intake/StylePhoto";
import { BlogView } from "../../../../src/blog/BlogView";
import type { BlogData, BlogPost } from "../../../../src/blog/types";
import { InformationPage } from "../../../../src/pages/Information/Page";
import { FAQPage } from "../../../../src/pages/FAQ/Page";
import { createPublicI18n } from "../../../../src/seo/i18n";

export interface PreviewFrameProps {
  className?: string;
  style?: CSSProperties;
}

export function EditorialProviders({ children, className, style }: PreviewFrameProps & { children: ReactNode }) {
  const i18n = useMemo(() => createPublicI18n(), []);
  return (
    <I18nextProvider i18n={i18n}>
      <MemoryRouter>
        <div dir="rtl" className={className} style={style}>
          {children}
        </div>
      </MemoryRouter>
    </I18nextProvider>
  );
}

export function StylePhotoHomePreview() {
  return <div className="size-44 overflow-hidden"><StylePhoto row={0} col={0} label="استودیو" /></div>;
}

export function StylePhotoHostsPreview() {
  return <div className="size-44 overflow-hidden"><StylePhoto row={0} col={1} label="اتاق اقامتگاه با چوب و پارچه‌های طبیعی" /></div>;
}

export function ProductLandingContentPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders
      className={className ?? "homa-homepage h-[900px] w-[1440px] overflow-y-auto bg-surface-page"}
      style={style}
    >
      <div className="homa-homepage min-h-screen">
        <ProductLandingContent />
      </div>
    </EditorialProviders>
  );
}

export function HomeScrollExperiencePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders
      className={className ?? "homa-homepage h-[900px] w-[1440px] overflow-y-auto bg-surface-page"}
      style={style}
    >
      <HomeScrollExperience />
    </EditorialProviders>
  );
}

export function HomeSectionsPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders
      className={className ?? "homa-homepage h-[1050px] w-[1440px] overflow-y-auto bg-surface-page"}
      style={style}
    >
      <main className="hs-page">
        <HomeHero />
        <HomeStudioExample />
        <HomeAccessories />
        <HomeFaq />
      </main>
    </EditorialProviders>
  );
}

export function HomeHeroPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage w-[1440px] bg-surface-page"} style={style}>
      <HomeHero />
    </EditorialProviders>
  );
}

export function HomeStudioExamplePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page w-[1440px] bg-surface-page"} style={style}>
      <HomeStudioExample />
    </EditorialProviders>
  );
}

export function HomeAccessoriesPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage w-[1440px] bg-surface-page"} style={style}>
      <HomeAccessories />
    </EditorialProviders>
  );
}

export function HomeBeforeBuyingWidePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page h-[900px] w-[1440px] bg-surface-page"} style={style}>
      <HomeBeforeBuying />
    </EditorialProviders>
  );
}

export function HomeBeforeBuyingShortPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page h-[700px] w-[390px] overflow-x-hidden overflow-y-auto"} style={style}>
      <HomeBeforeBuying />
    </EditorialProviders>
  );
}

export function HomeDesignChoicesWidePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page h-[900px] w-[1440px] bg-surface-page"} style={style}>
      <HomeDesignChoices />
    </EditorialProviders>
  );
}

export function HomeDesignChoicesShortPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page h-[560px] w-[390px] overflow-x-hidden overflow-y-auto"} style={style}>
      <HomeDesignChoices />
    </EditorialProviders>
  );
}

export function HostsLandingContentPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "h-[1000px] w-[1440px] overflow-y-auto bg-surface-page"} style={style}>
      <HostsLandingContent />
    </EditorialProviders>
  );
}

export function AudienceNavigationPreview({ host = true, className, style }: PreviewFrameProps & { host?: boolean }) {
  return (
    <EditorialProviders className={className ?? "homa-homepage min-h-[150px] w-[1000px] bg-surface-page p-10"} style={style}>
      <AudienceNavigation host={host} />
    </EditorialProviders>
  );
}

export function RoomEntrySectionPreview({ host = true, className, style }: PreviewFrameProps & { host?: boolean }) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page h-[760px] w-[1240px] overflow-y-auto bg-surface-page"} style={style}>
      <RoomEntrySection host={host} />
    </EditorialProviders>
  );
}

export function HomeFaqPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "homa-homepage hs-page w-[1280px] bg-surface-page"} style={style}>
      <HomeFaq />
    </EditorialProviders>
  );
}

export function HomePricingPreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "h-[1180px] w-[1240px] overflow-y-auto bg-surface-page"} style={style}>
      <HomePricing />
    </EditorialProviders>
  );
}

export function HomePricingStandalonePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "h-[1180px] w-[1240px] overflow-y-auto bg-surface-page"} style={style}>
      <HomePricing standalone />
    </EditorialProviders>
  );
}

const bedroomPost: BlogPost = {
  title: "قبل و بعد دکوراسیون اتاق خواب؛ چطور بدون تعویض تخت، اتاقی دنج بسازیم؟",
  slug: "cozy-bedroom-without-new-bed",
  excerpt: "چطور بدون تعویض تخت، اتاق خواب را دنج و زیباتر کنیم؟ تحلیل تصویری قبل و بعد با تمرکز بر روتختی، نورپردازی، گیاهان و وسایل موجود.",
  body: "## قبل و بعد این اتاق خواب؛ چه چیزی تغییر کرده است؟\n\nدر تصاویر این مقاله، اتاقی ساده با روتختی روشن، پرده حریر، فرش ایرانی و آینه قدی را با یک کانسپت گرم‌تر مقایسه می‌کنیم.\n\n## کدام وسایل بهتر است حفظ شوند؟\n\nپرده‌های روشن، آینه قدی چوبی و فرش ایرانی بخش مهمی از شخصیت اتاق هستند.",
  body_format: "markdown",
  category: { title: "روتختی و اتاق خواب", slug: "bedding", description: "" },
  cover_url: "/blog/images/cozy-bedroom-without-new-bed/cover.jpg",
  cover_alt: "کانسپت واقع‌گرایانه اتاق خواب با روتختی سرمه‌ای، نور گرم آباژور، فرش ایرانی و پرده روشن",
  author_name: "تحریریه هما",
  published_at: "",
  updated_at: "",
  reading_minutes: 2,
  seo_title: "تغییر دکوراسیون اتاق خواب بدون تعویض تخت",
  meta_description: "چطور بدون تعویض تخت، اتاق خواب را دنج و زیباتر کنیم؟",
};

const blogArchive: BlogData = {
  kind: "index",
  posts: [bedroomPost],
  categories: [bedroomPost.category],
  category: null,
  page: 1,
  count: 1,
  has_next: false,
};

const blogArticle: BlogData = { kind: "article", post: bedroomPost, related: [] };

export function BlogArchivePreview({ className, style }: PreviewFrameProps) {
  return (
    <div className={className ?? "h-[940px] w-[820px] overflow-y-auto bg-surface-page"} style={style}>
      <link rel="stylesheet" href="/blog.css" />
      <BlogView data={blogArchive} />
    </div>
  );
}

export function BlogArticlePreview({ className, style }: PreviewFrameProps) {
  return (
    <div className={className ?? "h-[940px] w-[820px] overflow-y-auto bg-surface-page"} style={style}>
      <link rel="stylesheet" href="/blog.css" />
      <BlogView data={blogArticle} />
    </div>
  );
}

export function InformationPagePreview({ page, className, style }: PreviewFrameProps & { page: "support" | "privacy" | "terms" }) {
  return (
    <EditorialProviders className={className ?? "h-[1120px] w-[920px] overflow-y-auto bg-surface-page"} style={style}>
      <InformationPage page={page} />
    </EditorialProviders>
  );
}

export function FAQPagePreview({ className, style }: PreviewFrameProps) {
  return (
    <EditorialProviders className={className ?? "h-[1120px] w-[1240px] overflow-y-auto bg-surface-page"} style={style}>
      <FAQPage staticDocument />
    </EditorialProviders>
  );
}
