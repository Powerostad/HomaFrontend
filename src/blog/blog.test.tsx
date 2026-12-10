import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BlogView } from './BlogView';
import { renderBlogDocument } from './entry';
import { blogSeo } from './seo';
import { safeLink, type BlogPost } from './types';
const post: BlogPost = { title: 'انتخاب پرده', slug: 'curtain-guide', excerpt: 'نور و حریم خصوصی', body: '## نور\n\nمتن با <img src=x onerror=alert(1)> و [لینک](javascript:alert).\n\n## انتخاب\n\n[طراحی](/studio)', category: { title: 'پرده', slug: 'curtains', description: '' }, cover_url: '', cover_alt: '', author_name: 'تحریریه هما', published_at: '2026-10-28T12:00:00Z', updated_at: '2026-10-29T12:00:00Z', reading_minutes: 2, seo_title: 'راهنمای انتخاب پرده', meta_description: 'انتخاب پرده مناسب خانه' };
const template = '<html><head><title>Old</title><meta name="description" content="old"><script type="module" src="/assets/main.js"></script></head><body><div id="root"></div></body></html>';
describe('Homa blog', () => {
  it('links to all three editorial guides from the journal when they are published', () => {
    const slugs = ['rug-size-before-pattern', 'choose-curtains-for-your-room', 'cozy-bedroom-without-new-bed'];
    const posts = slugs.map(slug => ({ ...post, slug }));
    const html = renderBlogDocument(
      { kind: 'index', posts, categories: [post.category], category: null, page: 1, count: posts.length, has_next: false },
      'https://homa.test', '/blog', template,
    );
    for (const slug of slugs) expect(html).toContain(`href="/blog/${slug}"`);
  });
  it('serves both comparisons on the journal landing page with their slider script', () => {
    const data = { kind: 'index' as const, posts: [post], categories: [post.category], category: null, page: 1, count: 25, has_next: true };
    const html = renderBlogDocument(data, 'https://homa.test', '/blog', template);
    expect(html).toContain('id="home-accessories"');
    expect(html).toContain('/images/home-story/accessories-after.webp');
    expect(html).toContain('/images/home-story/style-classic.webp');
    expect(html).toContain('/blog-comparisons.js');
    const nextPage = renderBlogDocument({ ...data, page: 2 }, 'https://homa.test', '/blog?page=2', template);
    expect(nextPage).not.toContain('id="home-accessories"');
    expect(nextPage).not.toContain('/blog-comparisons.js');
  });
  it('renders full article and navigation without client JavaScript', () => {
    const html = renderBlogDocument({ kind: 'article', post, related: [] }, 'https://homa.test', '/blog/curtain-guide', template);
    expect(html).toContain('lang="fa" dir="rtl"');
    expect(html).toContain('<h1>انتخاب پرده</h1>');
    expect(html).toContain('id="section-0"');
    expect(html).toContain('BlogPosting');
    expect(html).toContain('index, follow, max-image-preview:large');
    const metadata = blogSeo({ kind: 'article', post, related: [] }, 'https://homa.test', '/blog/curtain-guide');
    expect(metadata.jsonLd.find(node => node['@type'] === 'BlogPosting')?.publisher).toMatchObject({
      '@id': 'https://homa.test/#organization',
      logo: { '@type': 'ImageObject', url: 'https://homa.test/icons/homa-icon-512.png' },
    });
    expect(html).toContain('https://homa.test/blog/curtain-guide');
    expect(html).not.toContain('/assets/main.js');
    expect(html.match(/<title>/g)).toHaveLength(1);
  });
  it.each([
    ['rug-size-living-room', 'rugs', 'دیدن فرش‌ها در کاتالوگ هما'],
    ['choose-curtains-for-your-room', 'window_coverings', 'دیدن پرده‌ها در کاتالوگ هما'],
    ['small-living-room-lighting', 'lighting', 'دیدن چراغ‌ها و محصولات نورپردازی در کاتالوگ هما'],
    ['bedding-beyond-color', 'bedding', 'دیدن روتختی و کالای خواب در کاتالوگ هما'],
  ])('links %s to its catalog category in raw server HTML', (slug, category, label) => {
    const imported = slug !== 'bedding-beyond-color';
    const body = imported ? '<h2 id="guide">راهنما</h2><p>متن اصلی مقاله</p>' : '## راهنما\n\nمتن اصلی مقاله';
    const path = `/blog/${slug}`;
    const origin = 'https://homa.test';
    const html = renderBlogDocument({ kind: 'article', post: { ...post, slug, body, body_format: imported ? 'html' : 'markdown' }, related: [] }, origin, path, template);
    expect(html.match(/<a href="\/explore\?category=[^"]+">[^<]+<\/a>/g)).toEqual([
      `<a href="/explore?category=${category}">${label}</a>`,
    ]);
    expect(html).toContain(imported ? body : '<h2 id="section-0">راهنما</h2><p>متن اصلی مقاله</p>');
    expect(html).toContain('<a href="/studio">طراحی فضای من<span aria-hidden="true">←</span></a>');
    expect(html).toContain(`<link rel="canonical" href="${origin + path}">`);
  });
  it('does not add catalog links to an unrelated guide or to listing cards', () => {
    const origin = 'https://homa.test';
    const other = { ...post, slug: 'rug-size-before-pattern', category: { ...post.category, slug: 'rugs' } };
    const target = { ...other, slug: 'rug-size-living-room' };
    const article = renderBlogDocument({ kind: 'article', post: other, related: [target] }, origin, '/blog/rug-size-before-pattern', template);
    const archive = renderBlogDocument({ kind: 'index', posts: [target], categories: [], category: null, page: 1, count: 1, has_next: false }, origin, '/blog', template);
    expect(article).not.toContain('href="/explore?category=');
    expect(archive).not.toContain('href="/explore?category=');
  });
  it('uses versioned editorial CSS without loading the Studio stylesheet', () => {
    const html = renderBlogDocument({ kind: 'article', post, related: [] }, 'https://homa.test', '/blog/curtain-guide', template.replace('</head>', '<link rel="stylesheet" href="/assets/studio.css"></head>'), '/blog-abcd1234.css');
    expect(html).toContain('href="/blog-abcd1234.css"');
    expect(html).not.toContain('/assets/studio.css');
  });
  it('clearly labels existing inspiration covers without claiming an executed project', () => {
    const html = renderBlogDocument({ kind: 'article', post: { ...post, slug: 'bedding-beyond-color' }, related: [] }, 'https://myhoma.ir', '/blog/bedding-beyond-color', template);
    expect(html).toContain('/images/comparison/bedding/after.webp');
    expect(html).toContain('تصویر الهام‌بخش هما');
    expect(html).toContain('https://myhoma.ir/images/comparison/bedding/after.webp');
  });
  it('escapes article HTML and rejects unsafe links and schema closing tags', () => {
    const html = renderBlogDocument({ kind: 'article', post: { ...post, title: '</script><script>alert(1)</script>' }, related: [] }, 'https://homa.test', '/blog/curtain-guide', template);
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('</script><script>alert(1)');
    expect(html).toContain('href="/studio"');
    expect(safeLink('//bad.test')).toBe('');
    expect(safeLink('javascript:alert(1)')).toBe('');
  });
  it('renders category links and real pagination, and noindexes empty/error pages', () => {
    const data = { kind: 'index' as const, posts: [post], categories: [post.category], category: post.category, page: 2, count: 25, has_next: true };
    const html = renderToStaticMarkup(<BlogView data={data} />);
    expect(html).toContain('/blog/category/curtains?page=3');
    expect(html).toContain('href="/blog/category/curtains"');
    expect(blogSeo({ ...data, posts: [] }, 'https://homa.test', '/blog').robots).toContain('noindex');
    expect(blogSeo({ kind: 'not-found' }, 'https://homa.test', '/blog/missing').jsonLd).toEqual([]);
  });
  it('uses distinct Persian descriptions for all six category archives in shared metadata and raw HTML', () => {
    const origin = 'https://homa.test';
    const data = { kind: 'index' as const, posts: [post], categories: [], category: null, page: 1, count: 1, has_next: false };
    const blogDescription = 'راهنمای طراحی داخلی، انتخاب پرده و روتختی، اندازه فرش و چیدمان خانه با هما.';
    expect(blogSeo(data, origin, '/blog').description).toBe(blogDescription);
    const categories = [
      ['bedding', 'روتختی و اتاق خواب', 'افت پارچه'],
      ['curtains', 'پرده و نور', 'پذیرایی کوچک و کم‌نور'],
      ['design-guides', 'راهنمای طراحی و انتخاب', 'نصب تابلو'],
      ['furniture', 'مبلمان و چیدمان', 'میز جلو مبلی'],
      ['lighting', 'نورپردازی', 'نور آفتابی و مهتابی'],
      ['rugs', 'فرش', 'اندازهٔ فرش'],
    ];
    const descriptions = categories.map(([slug, title, subject]) => {
      const archive = { ...data, category: { slug, title, description: slug === 'bedding' ? blogDescription : '  ' } };
      const path = `/blog/category/${slug}`;
      const { description } = blogSeo(archive, origin, path);
      expect(description).toContain(subject);
      const html = renderBlogDocument(archive, origin, path, template);
      expect(html).toContain(`<meta name="description" content="${description}">`);
      expect(html).toContain(`<meta property="og:description" content="${description}">`);
      return description;
    });
    expect(new Set([blogDescription, ...descriptions]).size).toBe(7);
  });
  it('honors an editorial category description without changing the paginated canonical', () => {
    const description = 'راهنمای انتخاب پرده بر پایهٔ نور و حریم خصوصی اتاق';
    const data = { kind: 'index' as const, posts: [post], categories: [post.category], category: { ...post.category, description: ` ${description} ` }, page: 2, count: 25, has_next: true };
    const origin = 'https://homa.test';
    const path = '/blog/category/curtains?page=2';
    const meta = blogSeo(data, origin, path);
    expect(meta).toMatchObject({ description, canonical: origin + path, robots: 'index, follow, max-image-preview:large' });
    expect(renderBlogDocument(data, origin, path, template)).toContain(`<link rel="canonical" href="${origin + path}">`);
  });
  it('renders sanitized imported tables and inline illustrations in server HTML', () => {
    const imported: BlogPost = { ...post, body_format: 'html', body: '<h2 id="size">ابعاد</h2><table><tr><th>عرض</th><td>۸۰</td></tr></table><img src="/api/blog/assets/diagram.svg/" alt="نقشه میز">' };
    const html = renderBlogDocument({ kind: 'article', post: imported, related: [] }, 'https://myhoma.ir', '/blog/curtain-guide', template);
    expect(html).toContain('<table>');
    expect(html).toContain('journal-reading-without-toc');
    expect(html).toContain('/api/blog/assets/diagram.svg/');
    expect(html).not.toContain('&lt;table');
  });
});
