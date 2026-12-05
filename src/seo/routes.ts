// Alternate SSR also serves editorial pages and has its own private URL contract.
// Route names are case-insensitive; only Studio chat requires a UUID.
const privateRoutes = /^(?:\/basket|\/s\/[^/]+|\/studio(?:\/(?:hosts|projects|accommodation-test)|\/chat\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?|\/try-on\/[^/]+\/(?:upload|progress|result)|\/account\/(?:gallery(?:\/[^/]+)?|orders|settings))$/i;

export const STATIC_PATHS = ['/', '/hosts', '/explore', '/collaboration', '/contact', '/faq', '/terms', '/ai-interior-design', '/virtual-product-preview'] as const;
export type RouteMatch = { kind: 'static' | 'private' | 'missing'; path: string };
export function matchRoute(pathname: string): RouteMatch {
  const path = pathname.replace(/\/+$/, '') || '/';
  if ((STATIC_PATHS as readonly string[]).includes(path)) return { kind: 'static', path };
  const isPrivate = !/%(?:2f|5c|00)/i.test(path) && !path.includes('\\') && privateRoutes.test(path);
  return { kind: isPrivate ? 'private' : 'missing', path };
}
export function isTrackingParameter(key: string) { return /^(utm_.+|gclid|fbclid|msclkid|ref)$/i.test(key); }
export function canonicalSearch(params: URLSearchParams, paginated: boolean) {
  const result = new URLSearchParams();
  if (paginated && Number(params.get('page')) > 1) result.set('page', String(Number(params.get('page'))));
  return result.size ? `?${result}` : '';
}
