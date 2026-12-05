import { PartnershipFields, partnershipPayload } from './Collaboration/PartnershipFields';
import { HomeScrollExperience } from './ProductLanding/components/HomeScrollExperience';
import { HomeNavigation } from '@/components/HomeNavigation';
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { useSiteTranslation } from '@/i18n/siteCopy';
import { ARTICLES } from "@/seo/content";
import type { PublicPageData, PublicShop } from "@/seo/types";
import { apiPost } from "@/utils/apiClient";
import {
  ChevronDown,
  HelpCircle,
  Phone,
  ShieldCheck,
  Store as StoreIcon
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { InformationPage } from './Information/Page';

type PublicPageProps = { data: PublicPageData };
/** Shares the editorial entry with the client landing, without router/provider dependencies. */
export function SeoHome() {
  return <div className="homa-homepage"><HomeNavigation /><main><HomeScrollExperience /></main></div>;
}

function Breadcrumbs({ data }: PublicPageProps) {
  const { siteText, siteValue, siteDirection } = useSiteTranslation();
  if (!data.breadcrumbs.length) return null;
  return (
    <nav
      className="h-[40px] md:h-[44px] flex items-center justify-between px-[var(--spacing-md)] md:px-[var(--spacing-2xl)] w-full max-w-(--max-width-content) mx-auto overflow-x-auto no-scrollbar"
      dir={siteDirection()}
      aria-label={siteText("مسیر صفحه")}
    >
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        {siteValue(data.breadcrumbs.map((item, index) => {
          const isLast = index === data.breadcrumbs.length - 1;
          return (
            <span className="contents" key={`${item.path}-${index}`}>
              {siteValue(item.path && !isLast ? (
                <a
                  href={item.path}
                  className="text-[11px] md:text-[length:var(--text-caption-size)] font-[number:var(--font-weight-regular)] text-[var(--foreground)]/30 hover:text-[var(--foreground)]/60 transition-colors"
                >
                  {siteValue(item.name)}
                </a>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`text-[11px] md:text-[length:var(--text-caption-size)] ${isLast ? "font-[number:var(--font-weight-bold)] text-[var(--foreground)]/80" : "font-[number:var(--font-weight-regular)] text-[var(--foreground)]/30"}`}
                >
                  {siteValue(item.name)}
                </span>
              ))}
              {siteValue(!isLast && (
                <span className="text-[10px] text-[var(--foreground)]/10 mx-0.5">
                  /
                </span>
              ))}
            </span>
          );
        }))}
      </div>
    </nav>
  );
}

function CatalogPagination({ data }: PublicPageProps) {
  const { siteText, siteValue } = useSiteTranslation();
  const totalPages = Math.ceil(data.total / 20);
  if (totalPages < 2) return null;
  const href = (page: number) => {
    const query = new URLSearchParams(data.search || "");
    if (page === 1) query.delete("page");
    else query.set("page", String(page));
    const search = query.toString();
    return `${data.path}${search ? `?${search}` : ""}`;
  };
  return (
    <nav
      className="flex items-center justify-center gap-4 mt-12 mb-8"
      aria-label={siteText("صفحه‌بندی")}
    >
      {siteValue(data.page > 1 && (
        <a
          rel="prev"
          href={href(data.page - 1)}
          className="h-12 px-8 inline-flex items-center border border-black/10 hover:bg-black/5 text-[12px] font-bold tracking-widest"
        >
          {siteText("صفحه قبل")}</a>
      ))}
      <span className="text-[12px] text-black/40">
        {siteText("صفحه")}{siteValue(data.page)} {siteText("از")}{siteValue(totalPages)}
      </span>
      {siteValue(data.page < totalPages && (
        <a
          rel="next"
          href={href(data.page + 1)}
          className="h-12 px-8 inline-flex items-center border border-black/10 hover:bg-black/5 text-[12px] font-bold tracking-widest"
        >
          {siteText("صفحه بعد")}</a>
      ))}
    </nav>
  );
}

function ShopTile({ shop }: { shop: PublicShop }) {
  const { siteText, siteValue } = useSiteTranslation();
  return (
    <article className="flex flex-col w-full">
      <div className="relative aspect-[4/5] w-full rounded-none overflow-hidden bg-black/[0.02]">
        {siteValue(shop.logo_url ? (
          <div className="w-full h-full flex items-center justify-center p-6 bg-black/[0.02]">
            <ImageWithFallback
              src={shop.logo_url}
              alt={siteValue(shop.shop_name)}
              className="max-w-full max-h-full object-contain grayscale-[0.1] "
            />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-black/[0.03]">
            <StoreIcon size={48} className="text-black/10" strokeWidth={1} />
          </div>
        ))}
      </div>
      <div className="flex flex-col pt-4 px-0">
        <h2
          className="text-[14px] md:text-[16px] font-medium text-black/80 tracking-tight leading-none"
          style={{ fontFamily: "var(--font-family-vazirmatn)" }}
        >
          {siteValue(shop.shop_name)}
        </h2>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[10px] font-bold text-black/20 uppercase tracking-[0.1em]">
            {siteValue(shop.product_count)} {siteText("محصول")}</span>
          <span className="w-1 h-1 rounded-full bg-black/10" />
          <span className="text-[10px] font-bold text-black/20 uppercase tracking-[0.1em]">
            @{siteValue(shop.slug)}
          </span>
        </div>
      </div>
    </article>
  );
}

export function SeoExplorePage({ data }: PublicPageProps) {
  const { siteValue, siteText, siteDirection } = useSiteTranslation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  return (
    <div className="min-h-screen bg-white font-vazirmatn pb-32" dir={siteDirection()}>
      <Breadcrumbs data={data} />
      <header className="pt-6 pb-4 px-6 md:px-16 max-w-(--max-width-content) mx-auto w-full flex flex-col">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <h1
                className="text-[28px] md:text-[34px] font-medium text-black tracking-tight leading-none"
                style={{ fontFamily: "var(--font-family-vazirmatn)" }}
              >
                {siteText("فروشگاه‌های منتخب")}</h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] md:text-[11px] font-bold text-black/20 tracking-[0.2em] uppercase">
                  Curated by HOMA Editorial
                </span>
              </div>
            </div>
            <p className="hidden md:block max-w-xs text-[13px] text-black/40 font-medium leading-relaxed text-start">
              {siteText("مجموعه‌ای دست‌چین شده از برترین برندهای دکوراسیون داخلی، متناسب با استانداردهای زیبایی‌شناسی هُما.")}</p>
          </div>
          <div className="h-px w-full bg-black/[0.05]" />
        </div>
      </header>
      <div className="px-6 md:px-16 max-w-(--max-width-content) mx-auto w-full mt-10 mb-12 flex items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className="h-9 px-6 rounded-none text-[10px] font-bold uppercase tracking-[0.2em] transition-all border bg-black text-white border-black"
            style={{ fontFamily: "var(--font-family-vazirmatn)" }}
          >
            {siteText("همه")}</button>
        </div>
      </div>
      <main className="px-6 md:px-16 max-w-(--max-width-content) mx-auto w-full pb-32">
        {siteValue(data.shops.length ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-[16px] gap-y-[24px] md:gap-y-[32px]">
            {siteValue(data.shops.map((shop) => (
              <ShopTile key={shop.id} shop={shop} />
            )))}
          </div>
        ) : (
          <EmptyCatalog kind="فروشگاهی" />
        ))}
        {siteValue(data.shops.length > 0 && (
          <div className="mt-24 mb-12 flex flex-col items-center text-center">
            <div className="w-8 h-[1px] bg-black/5 mb-6" />
            <p className="text-[11px] font-bold text-black/15 max-w-[280px] leading-relaxed">
              {siteText("این لیست بر اساس سلیقه و فضاهای انتخابی شما به صورت هوشمند گردآوری شده است.")}</p>
          </div>
        ))}
        <CatalogPagination data={data} />
      </main>
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#FDFDFB] to-transparent pointer-events-none z-10" />
    </div>
  );
}

function EmptyCatalog({ kind }: { kind: string }) {
  const { siteText, siteValue } = useSiteTranslation();
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-black/[0.03] flex items-center justify-center mb-6">
        <StoreIcon size={24} className="text-black/20" strokeWidth={1.5} />
      </div>
      <h2 className="text-[16px] font-medium text-black/80 mb-2">
        {siteText("هنوز")}{siteValue(kind)} {siteText("اضافه نشده")}</h2>
      <p className="text-[13px] text-black/40 max-w-xs">
        {siteText("به زودی موارد جدیدی برای نمایش اضافه می‌شوند.")}</p>
    </div>
  );
}

const faqItems = [
  [
    "هما چیست؟",
    "هما یک پلتفرم هوشمند تجسم مبلمان است که با استفاده از هوش مصنوعی به شما کمک می‌کند قبل از خرید، محصولات را در فضای واقعی خانه‌تان ببینید.",
  ],
  [
    "قابلیت تجسم (Try-On) چگونه کار می‌کند؟",
    "یک عکس از اتاق خود آپلود می‌کنید و محصول مورد نظرتان را انتخاب می‌کنید تا هما آن را در فضای شما قرار دهد.",
  ],
  [
    "چه فرمت‌هایی برای تصاویر پشتیبانی می‌شود؟",
    "هما از JPG، JPEG و PNG پشتیبانی می‌کند. برای بهترین نتیجه از تصویر روشن و باکیفیت استفاده کنید.",
  ],
  [
    "آیا عکس اتاق من ذخیره می‌شود؟",
    "تصاویر برای پردازش استفاده می‌شوند و حریم خصوصی کاربران برای هُما اهمیت دارد.",
  ],
];

function InformationFrame({ children }: { children: ReactNode }) {
  const { siteValue, siteDirection } = useSiteTranslation();
  return (
    <div className="min-h-screen bg-surface-page flex flex-col" dir={siteDirection()}>
      <main className="flex-grow pt-20 md:pt-32 pb-24 px-6 max-w-4xl mx-auto w-full">
        {siteValue(children)}
      </main>
    </div>
  );
}

function SeoFaq() {
  const { siteText, siteValue } = useSiteTranslation();
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <InformationFrame>
      <div className="space-y-12">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-black/[0.03] flex items-center justify-center mx-auto">
            <HelpCircle className="w-8 h-8 opacity-60" />
          </div>
          <h1 className="text-[32px] md:text-[42px] font-bold text-black leading-tight">
            {siteText("سوالات متداول")}</h1>
          <p className="text-[16px] md:text-lg opacity-60 leading-relaxed max-w-2xl mx-auto">
            {siteText("پاسخ سوالات رایج درباره هما و نحوه استفاده از آن را اینجا بیابید.")}</p>
        </div>
        <div className="bg-white border border-black/[0.03] rounded-[24px] p-6 md:p-10 shadow-sm">
          {siteValue(faqItems.map(([question, answer], index) => (
            <div
              key={question}
              className="border-b border-black/[0.05] last:border-b-0"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                aria-expanded={openIndex === index}
                className="w-full py-6 flex items-center justify-between text-right gap-4"
              >
                <span className="font-medium text-[16px] md:text-[18px] text-black">
                  {siteValue(question)}
                </span>
                <ChevronDown
                  className={`w-5 h-5 opacity-40 transition-transform ${openIndex === index ? "rotate-180" : ""}`}
                />
              </button>
              {siteValue(openIndex === index && (
                <p className="pb-6 text-[14px] md:text-[15px] leading-relaxed text-black/60">
                  {siteValue(answer)}
                </p>
              ))}
            </div>
          )))}
        </div>
        <div className="text-center pt-8">
          <p className="text-[14px] opacity-50 mb-4">{siteText("سوال دیگری دارید؟")}</p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-black border-b border-black/20 pb-1 hover:border-black transition-colors"
          >
            {siteText("با ما تماس بگیرید")}</a>
        </div>
      </div>
    </InformationFrame>
  );
}

function SeoTerms() { return <InformationPage page="terms" />; }

function SeoContact({ data }: PublicPageProps) {
  const { siteValue, siteText, siteDirection } = useSiteTranslation();
  const instagram =
    data.supportUrl &&
    /^https:\/\/www\.instagram\.com\/myhoma\.ir\/?$/i.test(data.supportUrl)
      ? data.supportUrl
      : null;
  return (
    <div
      className="min-h-screen bg-[#FDFDFB] flex flex-col font-vazirmatn"
      dir={siteDirection()}
    >
      <main className="flex-grow pt-20 md:pt-32 pb-24 px-6 max-w-5xl mx-auto w-full">
        <div className="space-y-20 text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-[42px] font-bold text-black leading-tight">
              {siteText("مرکز پشتیبانی و اعتماد هُما")}</h1>
            <p className="text-lg opacity-60 leading-relaxed max-w-2xl mx-auto">
              {siteText("ما اینجا هستیم تا تجربه‌ی طراحی و خرید شما را به آرام‌ترین شکل ممکن رقم بزنیم. هُما همراه شما در خلق خانه است.")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {siteValue(instagram ? (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border border-black/[0.03] p-10 flex flex-col items-center gap-4 group rounded-[32px] shadow-sm shadow-black/[0.02]"
              >
                <div className="w-14 h-14 rounded-full bg-black/[0.02] flex items-center justify-center text-black group-hover:bg-black group-hover:text-white transition-all duration-500">
                  <Phone className="w-6 h-6" />
                </div>
                <h2 className="opacity-40 text-[12px] font-bold uppercase tracking-widest">
                  {siteText("اینستاگرام هُما")}</h2>
                <p className="font-bold text-[20px] tracking-tight">
                  <bdi dir="ltr">myhoma.ir</bdi>
                </p>
              </a>
            ) : (
              <div className="bg-white border border-black/[0.03] p-10 flex flex-col items-center gap-4 rounded-[32px] shadow-sm shadow-black/[0.02]">
                <div className="w-14 h-14 rounded-full bg-black/[0.02] flex items-center justify-center">
                  <Phone className="w-6 h-6" />
                </div>
                <h2 className="opacity-40 text-[12px] font-bold uppercase tracking-widest">
                  {siteText("ارتباط با پشتیبانی هُما")}</h2>
                <p className="text-[14px] text-black/50 leading-relaxed">
                  {siteText("در حال حاضر راه ارتباط مستقیم با پشتیبانی در این صفحه معرفی نشده است. برای راهنمای استفاده، پرسش‌های متداول را ببینید.")}</p>
              </div>
            ))}
            <div className="bg-white border border-black/[0.03] p-10 flex flex-col items-center gap-4 rounded-[32px] shadow-sm shadow-black/[0.02]">
              <div className="w-14 h-14 rounded-full bg-black/[0.02] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="opacity-40 text-[12px] font-bold uppercase tracking-widest">
                {siteText("راهنمای استفاده")}</h2>
              <a href="/faq" className="font-bold text-[20px] tracking-tight">
                {siteText("پرسش‌های متداول")}</a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SeoCollaboration() {
  const { siteText, siteValue, siteDirection } = useSiteTranslation();
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");
    try {
      const response = await apiPost("/partnerships/requests/", partnershipPayload(event.currentTarget), { skipAuth: true });
      setStatus(response.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };
  if (status === "success")
    return (
      <div
        className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6"
        dir={siteDirection()}
      >
        <div className="text-center space-y-4">
          <h1 className="text-[42px] font-light text-[#292b2d]">
            {siteText("درخواست شما ثبت شد")}</h1>
          <p className="text-[#292b2d]/60">
            {siteText("به زودی با شما در تماس خواهیم بود.")}</p>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col" dir={siteDirection()}>
      <main className="flex-grow flex flex-col md:flex-row relative z-10 pt-20">
        <div className="hidden md:block md:w-1/2 md:h-screen md:sticky md:top-0">
          <div className="w-full h-full p-6 md:p-12">
            <div className="relative w-full h-full overflow-hidden rounded-[2px]">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
                alt={siteText("نمایشگاه دیجیتال هُما")}
                className="w-full h-full object-cover grayscale-[0.1]"
              />
              <div className="absolute inset-0 bg-black/5" />
            </div>
          </div>
        </div>
        <div className="w-full md:w-1/2 flex flex-col justify-center py-12 md:py-24 px-6 md:px-20 lg:px-32">
          <div className="max-w-xl w-full">
            <div className="mb-16 space-y-6">
              <h1
                className="text-[42px] md:text-[56px] font-light text-[#292b2d] leading-[1.1] tracking-tighter"
                style={{ fontFamily: "var(--font-family-vazirmatn)" }}
              >
                {siteText("محصولات شما،")}<br /> {siteText("در خانه‌ی مشتریان ما.")}</h1>
              <p className="text-[#292b2d]/60 text-[18px] leading-relaxed max-w-md">
                {siteText("با پیوستن به اکوسیستم هُما، محصولات خود را به صورت هوشمند در فضاهای واقعی به نمایش بگذارید.")}</p>
            </div>
            <form onSubmit={submit} className="space-y-8">
              <PartnershipFields />
              {siteValue(status === "error" && (
                <p role="alert" className="text-sm text-[#5D0D02]">
                  {siteText("خطا در ثبت درخواست؛ لطفاً دوباره تلاش کنید.")}</p>
              ))}
              <button
                disabled={status === "sending"}
                type="submit"
                className="w-full bg-[#292b2d] text-white h-[64px] rounded-[12px] text-[16px] font-medium tracking-[0.1em] hover:bg-black transition-all disabled:opacity-50"
              >
                {siteValue(status === "sending" ? siteText("در حال ثبت...") : siteText("شروع همکاری رایگان"))}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

function SeoAcquisition({ data }: PublicPageProps) {
  const { siteValue } = useSiteTranslation();
  const article = ARTICLES[data.path];
  return (
    <InformationFrame>
      <article className="space-y-12">
        <header className="text-center space-y-6">
          <p className="text-[12px] font-bold tracking-widest text-black/40">
            {siteValue(article.eyebrow)}
          </p>
          <h1 className="text-[32px] md:text-[42px] font-bold text-black leading-tight">
            {siteValue(article.title)}
          </h1>
          <p className="text-[16px] md:text-lg opacity-60 leading-relaxed max-w-2xl mx-auto">
            {siteValue(article.description)}
          </p>
          {siteValue(article.cta && (
            <a
              href={article.cta.href}
              className="inline-flex h-12 items-center bg-black text-white px-6 text-[13px] font-bold"
            >
              {siteValue(article.cta.label)}
            </a>
          ))}
        </header>
        <div className="bg-white border border-black/[0.03] rounded-[24px] p-6 md:p-10 shadow-sm space-y-10">
          {siteValue(article.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-[18px] md:text-[20px] font-bold text-black border-r-4 border-black/10 pr-4">
                {siteValue(section.heading)}
              </h2>
              <p className="whitespace-pre-line text-[14px] md:text-[15px] leading-relaxed text-black/60">
                {siteValue(section.body)}
              </p>
            </section>
          )))}
        </div>
      </article>
    </InformationFrame>
  );
}

export function SeoInformationPage({ data }: PublicPageProps) {
  if (data.path === "/faq") return <SeoFaq />;
  if (data.path === "/terms") return <SeoTerms />;
  if (data.path === "/contact") return <SeoContact data={data} />;
  if (data.path === "/collaboration") return <SeoCollaboration />;
  return <SeoAcquisition data={data} />;
}
