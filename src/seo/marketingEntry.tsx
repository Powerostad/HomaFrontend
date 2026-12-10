import { homepageMetadata } from '../pages/ProductLanding/metadata';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { I18nextProvider } from 'react-i18next';
import { SeoProductLandingPage } from '../pages/ProductLanding/PublicPage';
import { HowItWorksContent } from '../pages/ProductLanding/HowItWorksPage';
import { HostsLandingContent } from '../pages/ProductLanding/HostsLandingContent';
import { PublicChromeHeader } from './PublicChrome';
import { Footer } from '../components/Footer';
import { createPublicI18n } from './i18n';
import { escapeHtml } from './metadata';
import { AppProvider } from '../context/AppContext';
import { PublicShowcase, showcaseSeo } from '../pages/Explore/PublicShowcase';
import { ContactPage } from '../pages/Contact/Page';
import { FAQPage } from '../pages/FAQ/Page';
import { CollaborationPage } from '../pages/Collaboration/Page';

const pages = {
  '/': { ...homepageMetadata, title: `${homepageMetadata.title} | HOMA` },
  '/how-it-works': { title: 'هما چطور کار می‌کند؟', description: 'مراحل طراحی فضا و انتخاب وسایل با هما.' },
  '/hosts': { title: 'طراحی اقامتگاه برای میزبان‌ها | هُما', description: 'از عکس آگهی تا راحتی مهمان؛ طراحی فضای اقامتگاه با هما.' },
  '/explore': { ...showcaseSeo, title: showcaseSeo.title + ' | HOMA' },
  '/contact': { title: 'تماس با هما', description: 'راه‌های تماس با پشتیبانی استودیو و تیم هما.' },
  '/faq': { title: 'سؤال‌های متداول هما', description: 'پاسخ پرسش‌های رایج دربارهٔ طراحی، تصاویر و استفاده از هما.' },
  '/collaboration': { title: 'همکاری با هما', description: 'درخواست همکاری فروشگاه‌ها و برندها با هما.' },
};

const homePreloads = [
  '<link rel="preload" as="image" href="/images/home-story/bedroom-original.jpg" type="image/jpeg" fetchpriority="high">',
  '<link rel="preload" as="font" href="/fonts/vazirmatn-v33.003.woff2" type="font/woff2" fetchpriority="low" crossorigin>',
].join('');

/** Existing public components only; never catalogues or user sessions. */
export function renderMarketingDocument(path: keyof typeof pages, template: string) {
  const page = pages[path];
  const i18n = createPublicI18n();
  const content = path === '/' ? <SeoProductLandingPage /> : path === '/how-it-works' ? <><PublicChromeHeader /><div className="h-[64px] md:h-[80px]" /><main><HowItWorksContent /></main><Footer /></> : path === '/hosts' ? <><PublicChromeHeader /><div className="h-[64px] md:h-[80px]" /><main><HostsLandingContent /></main><Footer /></> : path === '/explore' ? <PublicShowcase staticDocument /> : path === '/contact' ? <ContactPage staticDocument /> : path === '/faq' ? <FAQPage staticDocument /> : <CollaborationPage staticDocument />;
  const markup = renderToStaticMarkup(<StaticRouter location={path}><I18nextProvider i18n={i18n}><AppProvider>{content}</AppProvider></I18nextProvider></StaticRouter>);
  const canonical = `https://myhoma.ir${path}`;
  const schema = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'Organization', name: 'HOMA | هما', url: 'https://myhoma.ir', logo: 'https://myhoma.ir/icons/homa-icon-512.png' }, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'HOMA | هما', url: 'https://myhoma.ir', inLanguage: 'fa-IR' }]).replace(/</g, '\\u003c');
  const head = `<title>${escapeHtml(page.title)}</title><meta name="description" content="${escapeHtml(page.description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${escapeHtml(page.title)}"><meta property="og:description" content="${escapeHtml(page.description)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:image" content="https://myhoma.ir/images/seo/homa-preview.png"><meta name="twitter:card" content="summary_large_image">${path === '/' ? `<script type="application/ld+json">${schema}</script>` : ''}`;
  const document = path === '/' ? template.replace(/<meta name="viewport"[^>]*>/i, tag => tag + homePreloads) : template;
  return document.replace(/<title>[\s\S]*?<\/title>/gi, '').replace(/<meta[^>]+(?:name="description"|property="og:[^"]+")[^>]*>/gi, '').replace(/<link[^>]+rel="canonical"[^>]*>/gi, '').replace('</head>', `${head}</head>`).replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
}
