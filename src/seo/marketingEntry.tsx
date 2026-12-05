import { homepageMetadata } from '../pages/ProductLanding/metadata';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { I18nextProvider } from 'react-i18next';
import { SeoProductLandingPage } from '../pages/ProductLanding/PublicPage';
import { HostsLandingContent } from '../pages/ProductLanding/HostsLandingContent';
import { PublicChromeHeader } from './PublicChrome';
import { Footer } from '../components/Footer';
import { createPublicI18n } from './i18n';
import { escapeHtml } from './metadata';
import { AppProviders } from '../context/AppProviders';
import { PublicShowcase, showcaseSeo } from '../pages/Explore/PublicShowcase';
import { ContactPage } from '../pages/Contact/Page';
import { FAQPage } from '../pages/FAQ/Page';
import { CollaborationPage } from '../pages/Collaboration/Page';

const pages = {
  '/': { ...homepageMetadata, title: `${homepageMetadata.title} | HOMA` },
  '/hosts': { title: 'طراحی دکوراسیون اقامتگاه و کلبه برای میزبان‌ها | هما', description: 'طراحی داخلی اقامتگاه، ویلا و کلبه با هما؛ پیشنهاد تغییرات بر اساس عکس فضای واقعی، حفظ وسایل مناسب و انتخاب وسایل برای راحتی مهمان.' },
  '/explore': { ...showcaseSeo, title: showcaseSeo.title + ' | HOMA' },
  '/contact': { title: 'تماس با هما', description: 'راه‌های تماس با پشتیبانی استودیو و تیم هما.' },
  '/faq': { title: 'سؤال‌های متداول هما', description: 'پاسخ پرسش‌های رایج دربارهٔ طراحی، تصاویر و استفاده از هما.' },
  '/collaboration': { title: 'همکاری با هما', description: 'درخواست همکاری فروشگاه‌ها و برندها با هما.' },
};

const homePreloads = [
  '<link rel="preload" as="image" href="/images/home-editorial/hero-desktop-poster.webp" type="image/webp" fetchpriority="high">',
  '<link rel="preload" as="font" href="/fonts/vazirmatn-v33.003.woff2" type="font/woff2" fetchpriority="low" crossorigin>',
].join('');

/** Existing public components only; never catalogues or user sessions. */
export function renderMarketingDocument(path: keyof typeof pages, template: string) {
  const page = pages[path];
  const i18n = createPublicI18n();
  const content = path === '/' ? <SeoProductLandingPage /> : path === '/hosts' ? <><PublicChromeHeader /><div className="h-[64px] md:h-[80px]" /><main><HostsLandingContent /></main><Footer /></> : path === '/explore' ? <PublicShowcase staticDocument /> : path === '/contact' ? <ContactPage staticDocument /> : path === '/faq' ? <FAQPage staticDocument /> : <CollaborationPage staticDocument />;
  const markup = renderToStaticMarkup(<StaticRouter location={path}><I18nextProvider i18n={i18n}><AppProviders>{content}</AppProviders></I18nextProvider></StaticRouter>);
  const canonical = `https://myhoma.ir${path}`;
  const schema = JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'Organization', '@id': 'https://myhoma.ir/#organization', name: 'هما', alternateName: 'HOMA', url: 'https://myhoma.ir/', logo: 'https://myhoma.ir/icons/homa-icon-512.png', description: homepageMetadata.description },
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': 'https://myhoma.ir/#website', name: 'هما', alternateName: ['HOMA', 'MyHoma'], url: 'https://myhoma.ir/', inLanguage: 'fa-IR', publisher: { '@id': 'https://myhoma.ir/#organization' } },
    ...(path === '/' ? [] : [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'هما', item: 'https://myhoma.ir/' },
      { '@type': 'ListItem', position: 2, name: page.title, item: canonical },
    ] }]),
  ]).replace(/</g, '\\u003c');
  const head = `<title>${escapeHtml(page.title)}</title><meta name="description" content="${escapeHtml(page.description)}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${escapeHtml(page.title)}"><meta property="og:description" content="${escapeHtml(page.description)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:image" content="https://myhoma.ir/images/seo/homa-preview.png"><meta property="og:site_name" content="هما"><meta property="og:locale" content="fa_IR"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(page.title)}"><meta name="twitter:description" content="${escapeHtml(page.description)}"><meta name="twitter:image" content="${homepageMetadata.image}"><script type="application/ld+json">${schema}</script>`;
  const document = path === '/' ? template.replace(/<meta name="viewport"[^>]*>/i, tag => tag + homePreloads) : template;
  return document.replace(/<title>[\s\S]*?<\/title>/gi, '').replace(/<meta[^>]+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi, '').replace(/<link[^>]+rel="canonical"[^>]*>/gi, '').replace('</head>', `${head}</head>`).replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
}
