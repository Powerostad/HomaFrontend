import { escapeHtml } from './metadata';
import { STATIC_PATHS } from './routes';

export function sitemapXml(origin: string) {
  const urls = STATIC_PATHS.map(path => `<url><loc>${escapeHtml(origin + path)}</loc></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>
`;
}
