import type { PublicShop } from './types';

export class UpstreamError extends Error {}
export class CatalogNotFound extends Error {}
export interface CatalogPage<T> { count: number; next: string | null; results: T[]; }
export type CatalogReader = <T>(path: string, params?: Record<string, string | number>) => Promise<CatalogPage<T>>;
export function createCatalogReader(base: string, fetcher: typeof fetch = fetch): CatalogReader {
  const api = base.replace(/\/$/, '').replace(/\/api$/, '') + '/api';
  return async <T>(path: string, params: Record<string, string | number> = {}) => {
    const url = new URL(api + path);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetcher(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (response.status === 404) throw new CatalogNotFound('Catalog page not found');
      if (!response.ok) throw new UpstreamError(`Catalog HTTP ${response.status}`);
      const json = await response.json();
      if (json.success === false) throw new UpstreamError('Catalog unsuccessful response');
      const data = json.data ?? json;
      if (!Number.isSafeInteger(data.count) || data.count < 0 || !Array.isArray(data.results) || !(data.next === null || typeof data.next === 'string')) throw new UpstreamError('Invalid catalog envelope');
      return data as CatalogPage<T>;
    } catch (error) {
      if (error instanceof CatalogNotFound || error instanceof UpstreamError) throw error;
      throw new UpstreamError('Catalog request failed');
    } finally { clearTimeout(timer); }
  };
}
export function validateShop(s: PublicShop) {
  if (!s || typeof s.slug !== 'string' || !s.slug || typeof s.shop_name !== 'string' || !s.shop_name || !Number.isSafeInteger(s.product_count) || s.product_count < 0) throw new UpstreamError('Invalid public shop');
  return s;
}
