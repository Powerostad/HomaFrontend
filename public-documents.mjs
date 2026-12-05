// Live HTTP document routing (also used to select offline navigation fallback).
// Blog is dispatched separately. Store URLs are HTTP 404s even though the SPA
// redirects old store links. The accommodation test keeps its HTTP noindex shell
// regardless of the SPA build flag, which the document server does not read.
const publicPaths = new Set(['/', '/hosts', '/explore', '/collaboration', '/contact', '/faq', '/support', '/privacy', '/terms']);
const privatePaths = /^(?:\/basket|\/s\/[^/]+|\/studio(?:\/(?:hosts|projects|accommodation-test)|\/chat\/[^/]+)?|\/try-on\/[^/]+\/(?:upload|progress|result)|\/account\/(?:gallery(?:\/[^/]+)?|orders|settings))$/;
export function documentRoute(pathname) {
  if (/%(?:2f|5c|00)/i.test(pathname) || pathname.includes('\\')) return { status: 404 };
  const path = pathname.replace(/\/+$/, '') || '/';
  if (publicPaths.has(path)) {
    if (pathname !== path) return { status: 308, location: path };
    return { status: 200, path, public: true };
  }
  if (privatePaths.test(path)) return { status: 200, path, public: false };
  return { status: 404 };
}
