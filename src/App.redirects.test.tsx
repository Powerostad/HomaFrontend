// @vitest-environment jsdom
import { act, type PropsWithChildren } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Outlet } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('@/i18n/siteCopy', () => ({ useSiteTranslation: () => ({ siteText: (text: string) => text }) }));
vi.mock('./context/AppProviders', () => ({ AppProviders: ({ children }: PropsWithChildren) => children }));
vi.mock('./components/ProtectedRoute', () => ({ ProtectedRoute: ({ children }: PropsWithChildren) => children }));
vi.mock('./layout/Layout', () => ({ Layout: () => <main><Outlet /></main> }));
vi.mock('./components/ScrollToTop', () => ({ ScrollToTop: () => null }));
vi.mock('./components/HomaLoader', () => ({ HomaLoader: () => null }));
vi.mock('./pages/Information/Page', () => ({ InformationPage: () => null }));
vi.mock('./pages/ProductLanding/HostsPage', () => ({ HostsLandingPage: () => null }));
vi.mock('./pages/ProductLanding/Page', () => ({ ProductLandingPage: () => <h1>خانه</h1> }));
vi.mock('./pages/Studio/dev/LocalStudioPreview', () => ({ default: () => <h1>پیش‌نمایش استودیو</h1> }));
vi.mock('./pages/Explore/PublicShowcase', () => ({ PublicShowcase: () => <h1>محصولات</h1> }));
vi.mock('./pages/RoomRedesign/intake/StudioStartPage', () => ({ StudioStartPage: () => <h1>استودیو</h1> }));

let container: HTMLDivElement;
let root: Root;
let originalUrl: string;
let originalHistoryState: unknown;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubEnv('VITE_LOCAL_STUDIO_PREVIEW', 'false');
  vi.stubEnv('MODE', 'test');
  originalUrl = window.location.href;
  originalHistoryState = window.history.state;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  window.history.replaceState(originalHistoryState, '', originalUrl);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function open(path: string) {
  vi.resetModules();
  const { default: App } = await import('./App');
  window.history.replaceState(null, '', path);
  await act(async () => root.render(<App />));
  await act(async () => vi.dynamicImportSettled());
}

it.each([
  ['localhost', true, true],
  ['non-loopback.test', true, false],
  ['localhost', false, false],
] as const)('limits the local preview redirect on %s (DEV=%s)', async (host, dev, preview) => {
  const { jsdom } = globalThis as unknown as { jsdom: { reconfigure: (options: { url: string }) => void } };
  vi.stubEnv('DEV', dev);
  vi.stubEnv('VITE_LOCAL_STUDIO_PREVIEW', 'true');
  jsdom.reconfigure({ url: `http://${host}/` });
  try {
    await open('/?tag=one#details');
    expect(window.location.pathname + window.location.search + window.location.hash)
      .toBe(preview ? '/studio?tag=one#details' : '/?tag=one#details');
    expect(container.querySelector('h1')?.textContent).toBe(preview ? 'پیش‌نمایش استودیو' : 'خانه');
  } finally {
    jsdom.reconfigure({ url: originalUrl });
  }
});

it.each([
  ['/gallery', '/explore'],
  ['/shop', '/shop'],
  ['/store/old-shop/product/old-product', '/explore'],
  ['/try-on/result', '/explore'],
  ['/studio/start', '/studio'],
])('preserves query and fragment from %s to %s', async (entry, destination) => {
  const suffix = '?utm_source=saved%20link&tag=one&tag=two#details';
  await open(entry + suffix);
  expect(window.location.pathname + window.location.search + window.location.hash).toBe(destination + suffix);
});

it.each([[false, 'true'], [true, 'false']] as const)('sets the accommodation room while retaining other query values (DEV=%s, flag=%s)', async (dev, flag) => {
  vi.stubEnv('DEV', dev);
  vi.stubEnv('VITE_IMAGE_FIRST_ENABLED', flag);
  await open('/studio/accommodation-test?room=bedroom&tag=one&tag=two#details');
  expect(window.location.pathname).toBe('/studio');
  expect([...new URLSearchParams(window.location.search)]).toEqual([
    ['room', 'accommodation_test'], ['tag', 'one'], ['tag', 'two'],
  ]);
  expect(window.location.hash).toBe('#details');
});

it('leaves accommodation test unmatched when the production SPA flag is off', async () => {
  vi.stubEnv('DEV', false);
  vi.stubEnv('VITE_IMAGE_FIRST_ENABLED', 'false');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    await open('/studio/accommodation-test');
    expect(window.location.pathname).toBe('/studio/accommodation-test');
    expect(container.querySelector('main')).toBeNull();
  } finally {
    warn.mockRestore();
  }
});
