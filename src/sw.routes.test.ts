import { afterEach, describe, expect, it, vi } from 'vitest';

const origin = 'https://worker.test';

async function installFetchHandler(imageFirst = 'false') {
  vi.resetModules();
  vi.stubEnv('VITE_IMAGE_FIRST_ENABLED', imageFirst);
  const listeners = new Map<string, (event: unknown) => void>();
  vi.stubGlobal('self', {
    __WB_MANIFEST: [],
    location: { origin },
    addEventListener: (type: string, handler: (event: unknown) => void) => listeners.set(type, handler),
  });
  const network = vi.fn().mockRejectedValue(new TypeError('Network unavailable'));
  const shell = new Response('offline shell');
  const match = vi.fn().mockResolvedValue(shell);
  vi.stubGlobal('fetch', network);
  vi.stubGlobal('caches', { match });
  await import('./sw');
  return {
    network, match, shell,
    navigate(path: string) {
      const request = { url: new URL(path, origin).href, mode: 'navigate', method: 'GET' };
      const respondWith = vi.fn<(response: Promise<Response>) => void>();
      listeners.get('fetch')!({ request, respondWith });
      return { request, response: respondWith.mock.calls[0]?.[0] };
    },
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('offline navigation contract', () => {
  it('uses the shell for supported private URLs, including opaque session IDs', async () => {
    const worker = await installFetchHandler();
    for (const path of ['/studio', '/studio/hosts?room=bedroom', '/studio/chat/saved-room/', '/studio/projects', '/account/gallery/photo', '/s/share-token', '/try-on/prod_18/result']) {
      const { request, response } = worker.navigate(path);
      expect(await response, path).toBe(worker.shell);
      expect(worker.network).toHaveBeenLastCalledWith(request);
      expect(worker.match).toHaveBeenLastCalledWith('/offline-shell.html');
    }
  });

  it('leaves public documents, HTTP redirects, and missing routes to the server', async () => {
    const worker = await installFetchHandler();
    for (const path of ['/', '/support', '/privacy/', '/blog/article', '/shop', '/gallery', '/studio/start', '/try-on/upload', '/store', '/store/old-shop', '/store/old-shop/product/old-product', '/studio/compare', '/Studio/Chat/old', '/studio/chat/old/extra', '/studio/chat/a%2Fb', '/s/a%5Cb', '/account/gallery/a%00b']) {
      expect(worker.navigate(path).response, path).toBeUndefined();
    }
    expect(worker.network).not.toHaveBeenCalled();
    expect(worker.match).not.toHaveBeenCalled();
  });

  it('does not handle any removed flow, or fall back offline', async () => {
    const worker = await installFetchHandler();
    for (const path of ['/upload', '/precheck', '/processing', '/confirmation', '/result', '/error', '/product-not-found', '/studio/upload', '/studio/progress', '/studio/result/old-job', '/studio/project/old-project', '/redesign', '/redesign/old', '/gallery', '/shop', '/studio/start', '/try-on', '/try-on/upload', '/try-on/progress', '/try-on/result', '/store/shop', '/store/shop/product/item']) {
      expect(worker.navigate(`${path}/?lang=en`).response, path).toBeUndefined();
    }
    expect(worker.network).not.toHaveBeenCalled();
    expect(worker.match).not.toHaveBeenCalled();
  });

  it('leaves navigation to Nginx asset locations alone', async () => {
    const worker = await installFetchHandler();
    for (const path of ['/studio/chat/session.js?room=bedroom', '/studio/chat/session.WOFF2', '/s/share.HTML', '/s/share.HTML%0A', '/account/gallery/photo%2E%70ng']) {
      expect(worker.navigate(path).response, path).toBeUndefined();
    }
    expect(worker.network).not.toHaveBeenCalled();
    expect(worker.match).not.toHaveBeenCalled();
  });

  it('keeps fallback for opaque IDs when Nginx does not match an asset suffix', async () => {
    const worker = await installFetchHandler();
    for (const path of ['/studio/chat/session.v2?image=photo.png', '/studio/chat/session.json', '/studio/chat/session%FF', '/s/share.html/', '/try-on/item.js/result']) {
      expect(await worker.navigate(path).response, path).toBe(worker.shell);
    }
  });

  it('returns the HTTP response, even an error status, without using the shell', async () => {
    const worker = await installFetchHandler();
    const notFound = new Response('not found', { status: 404 });
    worker.network.mockResolvedValue(notFound);
    expect(await worker.navigate('/studio/chat/saved-room').response).toBe(notFound);
    expect(worker.match).not.toHaveBeenCalled();
  });

  it.each(['false', 'true'])('honors the accommodation build flag (%s)', async (flag) => {
    const worker = await installFetchHandler(flag);
    expect(await worker.navigate('/studio/accommodation-test/').response)
      .toBe(flag === 'true' ? worker.shell : undefined);
  });
});
