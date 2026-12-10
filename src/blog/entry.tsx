import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { createPublicI18n } from '../seo/i18n';
import { BlogView, showsJournalComparisons } from './BlogView';
import { blogSeo } from './seo';
import type { BlogData } from './types';
import { escapeHtml } from '../seo/metadata';
export function renderBlogDocument(data: BlogData, origin: string, path: string, template: string, stylesheet = '/blog.css') {
  const meta = blogSeo(data, origin, path);
  const schema = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
  const head = `<title>${escapeHtml(meta.title)} | HOMA</title><meta name="description" content="${escapeHtml(meta.description)}"><meta name="robots" content="${meta.robots}"><link rel="canonical" href="${escapeHtml(meta.canonical)}"><meta property="og:title" content="${escapeHtml(meta.title)}"><meta property="og:description" content="${escapeHtml(meta.description)}"><meta property="og:type" content="${meta.type}"><meta property="og:url" content="${escapeHtml(meta.canonical)}">${meta.image ? `<meta property="og:image" content="${escapeHtml(meta.image)}">` : ''}<meta name="twitter:card" content="${meta.image ? 'summary_large_image' : 'summary'}"><link rel="stylesheet" href="${escapeHtml(stylesheet)}"><script type="application/ld+json">${schema}</script>`;
  const body = renderToStaticMarkup(<I18nextProvider i18n={createPublicI18n()}><BlogView data={data} retryHref={path} /></I18nextProvider>);
  const comparisonScript = showsJournalComparisons(data, path) ? '<script defer src="/blog-comparisons.js"></script>' : '';
  return template.replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta[^>]+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi, '').replace(/<link[^>]+rel="canonical"[^>]*>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<link[^>]+rel="(?:modulepreload|stylesheet)"[^>]*>/gi, '').replace(/<link[^>]+rel="preload"[^>]+as="image"[^>]*>/gi, '').replace('</head>', head + '</head>').replace(/<html[^>]*>/, '<html lang="fa" dir="rtl">').replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>${comparisonScript}`);
}
