import { describe, expect, it } from 'vitest';
import { loadPage } from './loadPage';
import { createCatalogReader, UpstreamError, type CatalogReader } from './catalog';
import { matchRoute } from './routes';
import { sitemapXml } from './sitemap';
import { renderHead, serializeJson } from './metadata';
import type { PublicShop } from './types';
const shop: PublicShop = { id: 1, slug: 'shop', shop_name: 'فروشگاه', logo_url: null, product_count: 21 };
const options = { origin: 'https://myhoma.ir', apiBase: 'https://api.test', indexable: true };
const reader: CatalogReader = async <T>() => ({ count: 1, results: [shop] as T[], next: null });
const page = (path: string, read = reader, settings = options) => loadPage(new URL(path, 'https://untrusted-host.test'), read, settings);

describe('public route contract', () => {
  it('serves the separate host landing and its private design entry without catalogue availability', async () => {
    const unavailable: CatalogReader = async () => { throw new UpstreamError('No catalogue'); };
    const landing = await page('/hosts', unavailable);
    expect(landing.status).toBe(200);
    expect('data' in landing && landing.data.kind).toBe('home');
    expect('data' in landing && landing.data.seo.canonical).toBe('https://myhoma.ir/hosts');
    const entry = await page('/studio/hosts?room=bedroom', unavailable);
    expect(entry.status).toBe(200);
    expect('data' in entry && entry.data.kind).toBe('private');
  });
  it('uses configured origin and strips campaigns from canonicals', async () => {
    const result = await page('/?utm_source=campaign&gclid=secret');
    expect('data' in result && result.data.seo.canonical).toBe('https://myhoma.ir/');
    expect('data' in result && result.data.seo.robots).toContain('index, follow');
  });
  it('normalizes page 1 and trailing slashes with real redirects', async () => {
    expect(await page('/explore?page=1&utm_source=test')).toEqual({ status: 308, redirect: '/explore?utm_source=test' });
    expect(await page('/explore/')).toEqual({ status: 308, redirect: '/explore' });
  });
  it.each(['/seo-not-found', '/account/unknown', '/studio/no-such-page', '/upload', '/precheck', '/processing', '/confirmation', '/result', '/error', '/product-not-found', '/studio/upload', '/studio/progress', '/studio/result/old-job', '/studio/project/old-project', '/redesign', '/redesign/old', '/gallery', '/shop', '/studio/start', '/try-on', '/try-on/upload', '/try-on/progress', '/try-on/result', '/store/shop', '/store/shop/product/item', '/explore?page=99999', '/explore?page=-1', '/explore?page=NaN'])('returns actual 404: %s', async (path) => {
    const result = await page(path); expect(result.status).toBe(404);
    expect('data' in result && result.data.seo.robots).toContain('noindex');
  });
  it.each(['/studio', '/studio/hosts', '/studio/projects', '/studio/chat/ABCDEF12-3456-7890-ABCD-EF1234567890', '/basket', '/account/gallery/photo', '/s/share-token', '/try-on/item/upload', '/try-on/item/progress', '/try-on/item/result'])('noindexes known private routes: %s', async (path) => {
    const result = await page(path); expect(result.status).toBe(200);
    expect('data' in result && result.data.kind).toBe('private');
    expect('data' in result && result.data.seo.robots).toContain('noindex');
  });
  it.each(['/ACCOUNT/gallery', '/Account/Gallery/Photo%41bC', '/S/ShareToken', '/Try-On/ItemAbC/UPLOAD', '/STUDIO/CHAT/ABCDEF12-3456-7890-ABCD-EF1234567890'])('retains the mixed-case private URL verbatim: %s', async (path) => {
    const result = await page(path);
    expect(result.status).toBe(200);
    expect('data' in result && result.data).toMatchObject({ kind: 'private', path, seo: { canonical: options.origin + path, robots: 'noindex, follow' } });
  });
  it.each(['/STUDIO/Upload', '/STUDIO/Start', '/Shop', '/TRY-ON/Upload', '/ReDesign/ABCDEF12-3456-7890-ABCD-EF1234567890', '/Studio/Chat/NotAUuid'])('does not redirect or recognize removed aliases or non-UUID Studio chat URLs: %s', async (path) => {
    expect(await page(path)).toMatchObject({ status: 404, data: { kind: 'not-found' } });
  });
  it('keeps public filters and non-production out of the index', async () => {
    for (const result of [await page('/explore?search=rug'), await page('/', reader, { ...options, indexable: false })]) expect('data' in result && result.data.seo.robots).toContain('noindex');
  });
  it('does not mistake an explore outage for empty content', async () => {
    const broken: CatalogReader = async () => { throw new UpstreamError('Unavailable'); };
    const result = await page('/explore', broken);
    expect(result.status).toBe(503);
    expect('data' in result && result.data.kind).toBe('unavailable');
  });
  it('preserves page 2 canonical and data', async () => {
    const read: CatalogReader = async <T>() => ({ count: 21, next: null, results: [shop] as T[] });
    const result = await page('/explore?page=2', read);
    expect('data' in result && result.data.seo.canonical).toBe('https://myhoma.ir/explore?page=2');
  });
  it('does not treat arbitrary workflow suffixes as valid routes', () => {
    expect(matchRoute('/redesign/intake').kind).toBe('missing');
    expect(matchRoute('/redesign/session-id').kind).toBe('missing');
    expect(matchRoute('/studio/result/a/extra').kind).toBe('missing');
    expect(matchRoute('/store/%2Fprivate').kind).toBe('missing');
  });
});

describe('HTML metadata safety', () => {
  it('escapes dangerous serialized data and head attributes', async () => {
    const value = { name: '</script><script>alert(1)</script>\u2028' };
    expect(serializeJson(value)).not.toContain('<');
    expect(JSON.parse(serializeJson(value))).toEqual(value);
    const result = await page('/');
    if (!('data' in result)) throw new Error('Unexpected redirect');
    const html = renderHead({ ...result.data.seo, title: '"><script>alert(1)</script>' }, { google: '">bad' });
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('catalog contract and public sitemap', () => {
  it('rejects malformed envelopes and uses only the configured public API', async () => {
    const calls: string[] = [];
    const read = createCatalogReader('https://api.test/api', async (input) => { calls.push(String(input)); return new Response(JSON.stringify({ data: { count: 1, next: null, results: [] } })); });
    await read('/products/', { unique_link: 'abc' });
    expect(calls).toEqual(['https://api.test/api/products/?unique_link=abc']);
    const broken = createCatalogReader('https://api.test', async () => new Response('{}'));
    await expect(broken('/products/')).rejects.toThrow('Invalid catalog envelope');
  });
  it('lists only public URLs and escapes XML', () => {
    const xml = sitemapXml(options.origin);
    expect(xml).toContain('<loc>https://myhoma.ir/explore</loc>');
    for (const path of ['/gallery', '/store/', '/studio/upload', '/studio/chat/']) expect(xml).not.toContain(path);
    expect(sitemapXml('https://test/?x=1&y=2')).toContain('&amp;');
  });
});
