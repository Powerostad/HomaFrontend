import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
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
import { InformationPage } from "../../../../src/pages/Information/Page";
import { FAQPage } from "../../../../src/pages/FAQ/Page";
import {
  ProductLandingContentPreview,
  HomeScrollExperiencePreview,
  HomeSectionsPreview,
  HomeHeroPreview,
  HomeBeforeBuyingWidePreview,
  HomeBeforeBuyingShortPreview,
  HomeStudioExamplePreview,
  HomeDesignChoicesWidePreview,
  HomeDesignChoicesShortPreview,
  HomeAccessoriesPreview,
  HomeFaqPreview,
  HomePricingPreview,
  HomePricingStandalonePreview,
  HostsLandingContentPreview,
  AudienceNavigationPreview,
  RoomEntrySectionPreview,
  StylePhotoHomePreview,
  StylePhotoHostsPreview,
  BlogArchivePreview,
  BlogArticlePreview,
  InformationPagePreview,
  FAQPagePreview,
} from "./Previews";
import EditorialIntro from "./BoardIntro";
import HomeSections from "./BoardHomeSections";
import HomeBeforeBuyingWide from "./BoardHomeBeforeBuyingWide";
import HomeBeforeBuyingShort from "./BoardHomeBeforeBuyingShort";
import HomeDesignChoicesWide from "./BoardHomeDesignChoicesWide";
import HomeDesignChoicesShort from "./BoardHomeDesignChoicesShort";
import HostsContent from "./BoardHostsContent";
import HostPatterns from "./BoardHostPatterns";
import HomeFaqBoard from "./BoardHomeFaq";
import HomePricingBoard from "./BoardHomePricing";
import BlogBoard from "./BoardBlog";
import InformationBoard from "./BoardInformation";
import FaqPageBoard from "./BoardFaqPage";
import EditorialDebt from "./BoardDebt";

export default function PublicEditorialCanvas() {
  return (
    <Canvas name="Public Editorial">
      <Storyboard id="EditorialIntro" name="Public Editorial — Scope" component={EditorialIntro} layout={{ x: 0, y: 0 }} />
      <Storyboard id="PublicHomeContent" name="Public home content" component={ProductLandingContentPreview} layout={{ x: 1000, y: 0 }} />
      <Storyboard id="HomeSections" name="Homepage — Active sections" component={HomeSections} layout={{ x: 2520, y: 0 }} />
      <Storyboard id="HomeBeforeBuyingWide" name="Pinned story — Long viewport" component={HomeBeforeBuyingWide} layout={{ x: 4040, y: 0, width: 1440, height: 900 }} responsive />
      <Storyboard id="HomeBeforeBuyingShort" name="Pinned story — Short viewport fallback" component={HomeBeforeBuyingShort} layout={{ x: 0, y: 1180, width: 390, height: 700 }} responsive />
      <Storyboard id="HomeDesignChoicesWide" name="Design choices — Long viewport" component={HomeDesignChoicesWide} layout={{ x: 500, y: 1180, width: 1440, height: 900 }} responsive />
      <Storyboard id="HomeDesignChoicesShort" name="Design choices — Short viewport fallback" component={HomeDesignChoicesShort} layout={{ x: 2020, y: 1180, width: 390, height: 560 }} responsive />
      <Storyboard id="HostsContent" name="Hosts — Public content" component={HostsContent} layout={{ x: 2520, y: 1180 }} />
      <Storyboard id="HostPatterns" name="Hosts — Audience and room entry" component={HostPatterns} layout={{ x: 4040, y: 1180 }} />
      <Storyboard id="HomeFaq" name="Homepage — FAQ and close" component={HomeFaqBoard} layout={{ x: 0, y: 2380 }} />
      <Storyboard id="HomePricing" name="Homepage — Packages and costs" component={HomePricingBoard} layout={{ x: 1320, y: 2380 }} />
      <Storyboard id="Blog" name="Journal — Archive and article" component={BlogBoard} layout={{ x: 2620, y: 2380 }} />
      <Storyboard id="Information" name="Public information documents" component={InformationBoard} layout={{ x: 0, y: 3580 }} />
      <Storyboard id="FaqPage" name="FAQ — Public route" component={FaqPageBoard} layout={{ x: 1020, y: 3580 }} />
      <Storyboard id="EditorialDebt" name="Design System Debt" component={EditorialDebt} layout={{ x: 2340, y: 3580 }} />
    </Canvas>
  );
}

defineAsset(ProductLandingContent, {
  libraries: ["Design System"],
  usageInstructions: "محتوای عمومی خانه بدون پوستهٔ سایت. از این ترکیب برای بدنهٔ خانهٔ عمومی استفاده کن و پوستهٔ سراسری را از App Shell بگیر.",
  variants: { Homepage: { render: () => <ProductLandingContentPreview /> } },
});

defineAsset(HomeScrollExperience, {
  libraries: ["Design System"],
  usageInstructions: "ترکیب زندهٔ روایت خانه: گالری ورودی، مسیر عمودی/افقی خرید، نمونهٔ طراحی، انتخاب‌های طراحی، اکسسوری‌ها و پرسش‌های خانه.",
  variants: { EditorialFlow: { render: () => <HomeScrollExperiencePreview /> } },
});

defineAsset(HomeHero, {
  libraries: ["Design System"],
  usageInstructions: "گالری تصویری ابتدای صفحهٔ خانه با عکس‌های واقعی پروژه، حالت قبل/بعد و پیوند به مسیر مرتبط.",
  variants: { HeroGallery: { render: () => <HomeHeroPreview /> } },
});

defineAsset(HomeBeforeBuying, {
  libraries: ["Design System"],
  usageInstructions: "روایت عکاسی‌شدهٔ تصمیم خرید؛ اسکرول عمودی در صفحه‌های بلند، و پیمایش بومی افقی در صفحهٔ کوتاه یا کاهش حرکت.",
  variants: {
    PinnedLongViewport: { render: () => <HomeBeforeBuyingWidePreview /> },
    ShortViewportFallback: { render: () => <HomeBeforeBuyingShortPreview /> },
  },
});

defineAsset(HomeStudioExample, {
  libraries: ["Design System"],
  usageInstructions: "نمونهٔ طراحی و خرید برای صفحهٔ خانه با عکس کلبه، نقاط تعاملی محصول، قیمت و پیوند فروشنده.",
  variants: { DesignAndShopping: { render: () => <HomeStudioExamplePreview /> } },
});

defineAsset(HomeDesignChoices, {
  libraries: ["Design System"],
  usageInstructions: "انتخاب‌های طراحی برای چهار نمونهٔ عکاسی‌شده؛ صفحهٔ بلند آن را با اسکرول pin می‌کند و صفحهٔ کوتاه/کاهش حرکت انتخاب مستقیم را نگه می‌دارد.",
  variants: {
    PinnedLongViewport: { render: () => <HomeDesignChoicesWidePreview /> },
    ShortViewportFallback: { render: () => <HomeDesignChoicesShortPreview /> },
  },
});

defineAsset(HomeAccessories, {
  libraries: ["Design System"],
  usageInstructions: "دو روایت اکسسوری و سبک با عکس‌های واقعی و BeforeAfterSlider مشترک از Content and Data. این canvas مالک declaration رسانه یا slider نیست.",
  variants: { PhotoStories: { render: () => <HomeAccessoriesPreview /> } },
});

defineAsset(HomeFaq, {
  libraries: ["Design System"],
  usageInstructions: "پرسش‌های خانه با disclosure بومی و CTA پایانی. متن‌ها و اتصال به مسیر طراحی در خود صفحهٔ خانه باقی می‌مانند.",
  variants: { HomeQuestions: { render: () => <HomeFaqPreview /> } },
});

defineAsset(HomePricing, {
  libraries: ["Design System"],
  usageInstructions: "تعرفه‌های فعلی استودیو، اعتبارها، خروجی هر پروژه و شرایط/هزینه‌های جداگانه. ارقام را از منبع قیمت محصول بگیر.",
  variants: {
    HomepageSection: { render: () => <HomePricingPreview /> },
    StandalonePreview: { render: () => <HomePricingStandalonePreview /> },
  },
});

defineAsset(HostsLandingContent, {
  libraries: ["Design System"],
  usageInstructions: "بدنهٔ عمومی مسیر میزبان؛ شامل عکس الهام، هدف‌های میزبان و انتخاب نوع فضا. پوستهٔ عمومی و هدر/فوتر از App Shell می‌آیند.",
  variants: { HostsContent: { render: () => <HostsLandingContentPreview /> } },
});

defineAsset(AudienceNavigation, {
  libraries: ["Design System"],
  usageInstructions: "پیوندهای دو مقصد خانه و میزبان در بدنهٔ عمومی. مقدار host در صفحهٔ Hosts فعال است؛ هدر سراسری در App Shell باقی می‌ماند.",
  variants: { Hosts: { render: () => <AudienceNavigationPreview host /> } },
});

defineAsset(RoomEntrySection, {
  libraries: ["Design System"],
  usageInstructions: "شروع طراحی با انتخاب یکی از فضاهای واقعی برای میزبان‌ها؛ عکس‌ها و گزینه‌های اتاق از داده‌های Studio intake می‌آیند.",
  variants: { HostRooms: { render: () => <RoomEntrySectionPreview host /> } },
});

defineAsset(BlogView, {
  libraries: ["Design System"],
  usageInstructions: "قالب عمومی مجله برای فهرست، دسته و مقاله؛ BlogPage آن را با دادهٔ API و renderer سرور با همان دادهٔ صفحه رندر می‌کنند.",
  variants: {
    Archive: { render: () => <BlogArchivePreview /> },
    Article: { render: () => <BlogArticlePreview /> },
  },
});

defineAsset(InformationPage, {
  libraries: ["Design System"],
  usageInstructions: "سند عمومی مستقل برای پشتیبانی، حریم خصوصی یا شرایط. محتوا از ترجمه‌های رسمی می‌آید؛ پوستهٔ authenticated به سند عمومی تحمیل نمی‌شود.",
  variants: {
    Support: { render: () => <InformationPagePreview page="support" /> },
    Privacy: { render: () => <InformationPagePreview page="privacy" /> },
    Terms: { render: () => <InformationPagePreview page="terms" /> },
  },
});

defineAsset(FAQPage, {
  libraries: ["Design System"],
  usageInstructions: "صفحهٔ عمومی FAQ با حالت SPA و staticDocument برای HTML اولیه. هدر و فوتر واقعی خودش را نمایش می‌دهد و declaration جداگانه‌ای برای پوسته ایجاد نمی‌کند.",
  variants: { StaticPublicPage: { render: () => <FAQPagePreview /> } },
});

defineAsset(StylePhoto, {
  libraries: ["Design System"],
  usageInstructions: "Framed crop from the existing Studio style atlas. Use for the room and style tiles in home, hosts and Studio onboarding; label the selected room or visual style.",
  variants: {
    Home: { render: () => <StylePhotoHomePreview /> },
    Hosts: { render: () => <StylePhotoHostsPreview /> },
  },
});
