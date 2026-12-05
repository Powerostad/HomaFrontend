// @vitest-environment jsdom
import { act, type PropsWithChildren } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Outlet, useParams } from 'react-router-dom';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

// Exercise App's actual route table, Studio entry logic and auth boundary.
// Keep feature rendering and effects (network, analytics, shell) out of the test.
const auth = vi.hoisted(() => {
  vi.stubEnv('VITE_LOCAL_STUDIO_PREVIEW', 'false');
  return { isLoggedIn: false, isInitialized: true };
});
vi.mock('./context/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('./context/AppProviders', () => ({ AppProviders: ({ children }: PropsWithChildren) => children }));
vi.mock('./layout/Layout', () => ({ Layout: () => <main><Outlet /></main> }));
vi.mock('./components/ScrollToTop', () => ({ ScrollToTop: () => null }));
vi.mock('./components/HomaLoader', () => ({ HomaLoader: () => <div role="status">در حال بارگذاری</div> }));
vi.mock('./components/AuthModal', () => ({ AuthModal: ({ isOpen }: { isOpen: boolean }) =>
  isOpen ? <div role="dialog" aria-label="ورود به حساب" /> : null,
}));

vi.mock('./pages/Information/Page', () => ({ InformationPage: () => <h1>اطلاعات</h1> }));
vi.mock('./pages/ProductLanding/HostsPage', () => ({ HostsLandingPage: () => <h1>میزبان‌ها</h1> }));
vi.mock('./pages/ProductLanding/Page', () => ({ ProductLandingPage: () => <h1>خانه</h1> }));
vi.mock('./pages/Explore/PublicShowcase', () => ({ PublicShowcase: () => <h1>محصولات</h1> }));
vi.mock('./pages/RoomRedesign/intake/StudioIntake', () => ({ StudioIntake: ({ host }: { host: boolean }) =>
  <h1>{host ? 'طراحی اقامتگاه' : 'شروع طراحی'}</h1>,
}));
vi.mock('./pages/RoomRedesign/intake/StudioIntroduction', () => ({ StudioIntroduction: () => null }));
vi.mock('./pages/RoomRedesign/intake/StudioCreditPurchase', () => ({ StudioCreditPurchase: () => null }));
vi.mock('./pages/RoomRedesign/RoomRedesignPage', () => ({ RoomRedesignPage: function SavedDesign() {
  const { sessionId } = useParams();
  return <h1>طرح ذخیره‌شده: {sessionId}</h1>;
} }));
vi.mock('./pages/Studio/ProjectsDashboard', () => ({ StudioProjectsDashboard: () => <h1>پروژه‌های طراحی</h1> }));
vi.mock('./pages/TryOn/UploadPage', () => ({ TryOnUploadPage: () => <h1>بارگذاری محصول</h1> }));
vi.mock('./pages/TryOn/ProgressPage', () => ({ TryOnProgressPage: () => <h1>پردازش محصول</h1> }));
vi.mock('./pages/TryOn/ResultPage', () => ({ TryOnResultPage: () => <h1>نتیجه محصول</h1> }));
vi.mock('./pages/Shared/SharedPage', () => ({ default: () => <h1>طرح اشتراکی</h1> }));
vi.mock('./pages/Basket', () => ({ BasketPage: () => <h1>سبد خرید</h1> }));
vi.mock('./pages/Account/GalleryPage', () => ({ default: () => <h1>گالری حساب</h1> }));
vi.mock('./pages/Account/GalleryDetailPage', () => ({ default: function GalleryDetail() {
  const { id } = useParams();
  return <h1>تصویر گالری: {id}</h1>;
} }));

let container: HTMLDivElement;
let root: Root;
let originalUrl: string;
let originalHistoryState: unknown;
const actEnvironment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
const originalActEnvironment = actEnvironment.IS_REACT_ACT_ENVIRONMENT;

beforeEach(() => {
  actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;
  auth.isLoggedIn = false;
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
  actEnvironment.IS_REACT_ACT_ENVIRONMENT = originalActEnvironment;
});

afterAll(() => vi.unstubAllEnvs());

async function open(path: string) {
  window.history.replaceState(null, '', path);
  await act(async () => root.render(<App />));
  await act(async () => vi.dynamicImportSettled());
}

const heading = () => container.querySelector('main h1')?.textContent;
const signIn = () => container.querySelector('[role="dialog"][aria-label="ورود به حساب"]');

describe('app routes', () => {
  it.each([
    ['/studio', 'شروع طراحی'],
    ['/studio/hosts', 'طراحی اقامتگاه'],
  ])('opens %s without sign-in', async (path, title) => {
    await open(path);
    expect(heading()).toBe(title);
    expect(signIn()).toBeNull();
    expect(window.location.pathname).toBe(path);
  });

  it('opens a saved Studio chat for a signed-in user', async () => {
    const path = '/studio/chat/saved-room';
    auth.isLoggedIn = true;
    await open(path);
    expect(heading()).toBe('طرح ذخیره‌شده: saved-room');
    expect(signIn()).toBeNull();
    expect(window.location.pathname).toBe(path);
  });

  it('requires sign-in before opening a saved Studio chat', async () => {
    await open('/studio/chat/saved-room');
    expect(signIn()).not.toBeNull();
    expect(heading()).toBeUndefined();
    expect(window.location.pathname).toBe('/studio/chat/saved-room');
  });

  it.each(['/account/gallery', '/account/gallery/saved-photo'])('shows the sign-in modal over %s for guests', async path => {
    await open(path);
    // The existing modal guard leaves a backdrop mounted, rather than redirecting.
    expect(signIn()).not.toBeNull();
    expect(window.location.pathname).toBe(path);
  });

  it.each([
    ['/account/gallery', 'گالری حساب'],
    ['/account/gallery/saved-photo', 'تصویر گالری: saved-photo'],
  ])('opens %s without a sign-in modal for a signed-in user', async (path, title) => {
    auth.isLoggedIn = true;
    await open(path);
    expect(heading()).toBe(title);
    expect(signIn()).toBeNull();
  });

  it.each([
    ['/explore', 'محصولات'],
    ['/studio/projects', 'پروژه‌های طراحی'],
    ['/try-on/item/upload', 'بارگذاری محصول'],
    ['/try-on/item/progress', 'پردازش محصول'],
    ['/try-on/item/result', 'نتیجه محصول'],
    ['/s/shared-token', 'طرح اشتراکی'],
    ['/basket', 'سبد خرید'],
  ])('keeps canonical route %s', async (path, title) => {
    auth.isLoggedIn = true;
    await open(path);
    expect(window.location.pathname).toBe(path);
    expect(heading()).toBe(title);
  });

  it.each(['/not-a-homa-route', '/upload', '/precheck', '/processing', '/confirmation', '/result', '/error', '/product-not-found', '/studio/upload', '/studio/progress', '/studio/result/old-job', '/studio/project/old-project', '/redesign', '/redesign/old', '/gallery', '/shop', '/studio/start', '/try-on', '/try-on/upload', '/try-on/progress', '/try-on/result', '/store/shop', '/store/shop/product/item'])('does not mount or redirect %s', async path => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const url = `${path}?tag=one&tag=two#details`;
    try {
      await open(url);
      expect(container.querySelector('main')).toBeNull();
      expect(signIn()).toBeNull();
      expect(window.location.pathname + window.location.search + window.location.hash).toBe(url);
    } finally {
      warn.mockRestore();
    }
  });
});
