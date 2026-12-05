// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, AUTH_SESSION_KEY, setStoredTokens } from '@/utils/apiClient';
import { AppProviders } from '@/context/AppProviders';
import { prepareDownload, triggerDownload, triggerShare } from '@/utils/downloadUtils';
import { TryOnProgressPage } from './ProgressPage';
import { TryOnResultPage } from './ResultPage';
import { TryOnUploadPage } from './UploadPage';
import { resolveTryOnResult, useTryOnFlow } from './tryOnFlow';

const io = vi.hoisted(() => ({
  cachedProduct: null as Record<string, unknown> | null,
  owner: '', loggedIn: true, initialized: true, upload: vi.fn(), get: vi.fn(), wake: vi.fn(), convert: vi.fn(), login: vi.fn(), fetchProduct: vi.fn(), setProduct: vi.fn(), authSuccess: vi.fn(),
}));
vi.mock('@/config/appConfig', () => ({ appConfig: { apiBaseUrl: 'https://api.example', apiTimeout: 30_000 } }));
vi.mock('@/i18n/config', () => ({ default: { language: 'en' } }));
vi.mock('@/utils/apiClient', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/utils/apiClient')>(),
  apiGet: io.get, apiUpload: io.upload, getAuthSessionId: () => io.owner,
}));
vi.mock('@/utils/imageConversion', () => ({ convertHeicToJpeg: io.convert }));
vi.mock('@/services/realtimeClient', () => ({ realtimeClient: { isConnected: () => true, waitForEvent: io.wake } }));
vi.mock('@/analytics/events', () => ({
  trackProcessingStarted: vi.fn(), trackProcessingCompleted: vi.fn(), trackProcessingFailed: vi.fn(),
  trackGalleryEvent: vi.fn(), trackResultAction: vi.fn(), trackResultViewed: vi.fn(),
  trackFileSelected: vi.fn(), trackSizeSelected: vi.fn(), trackTryOnUploadViewed: vi.fn(),
}));
vi.mock('@/i18n/siteCopy', () => ({
  useSiteTranslation: () => ({ siteValue: (v: unknown) => v, siteText: (v: string) => v, siteDirection: () => 'rtl' }),
  siteText: (v: string) => v,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const passProvider = vi.hoisted(() => ({ children }: { children: ReactNode }) => children);
vi.mock('@/context/AuthContext', () => ({
  AuthProvider: passProvider,
  useAuth: () => ({ isLoggedIn: io.loggedIn, isInitialized: io.initialized, login: io.login }),
}));
vi.mock('@/context/BasketContext', () => ({ BasketProvider: passProvider, useBasket: vi.fn() }));
vi.mock('@/context/RealtimeContext', () => ({ RealtimeProvider: passProvider, useRealtime: vi.fn() }));
vi.mock('@/context/AppProviders', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/context/AppProviders')>(),
  useProduct: () => ({ product: io.cachedProduct, setProduct: io.setProduct }),
  useSession: () => ({ trackKPI: vi.fn() }),
}));
vi.mock('@/components/AuthModal', () => ({ AuthModal: ({ isOpen, onSuccess }: { isOpen: boolean; onSuccess: () => void }) => {
  if (!isOpen) return null;
  io.authSuccess(onSuccess);
  return <div data-auth-modal />;
} }));
vi.mock('@/components/ContextBar', () => ({ ContextBar: ({ items }: { items: { label: string; href?: string }[] }) =>
  <>{items.map((item) => item.href && <a key={item.href} href={item.href}>{item.label}</a>)}</>,
}));
vi.mock('@/components/SizeSelectionModal', () => ({ SizeSelectionModal: ({ isOpen, sizes, onSelect }: {
  isOpen: boolean; sizes: { code: string; display: string }[]; onSelect: (code: string) => void;
}) => isOpen ? sizes.map(({ code, display }) => <button key={code} onClick={() => onSelect(code)}>{display}</button>) : null }));
vi.mock('@/services/productService', () => ({ fetchProduct: io.fetchProduct }));
vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/ProgressScreen', () => ({
  ProgressScreen: ({ uploadProgress }: { uploadProgress: number }) => <output>{uploadProgress}</output>,
}));
vi.mock('@/components/basket/AddToBasketButton', () => ({ AddToBasketButton: () => null }));
vi.mock('@/components/BuyButton', () => ({ BuyButton: () => null }));
vi.mock('@/components/InlineFeedbackWidget', () => ({ InlineFeedbackWidget: () => null }));
vi.mock('@/components/SidebarMenu', () => ({ SidebarMenu: () => null }));
vi.mock('@/components/figma/ImageWithFallback', () => ({ ImageWithFallback: () => null }));
vi.mock('@/utils/productLoader', () => ({ getProductById: vi.fn().mockResolvedValue(null) }));
vi.mock('@/services/socialGalleryService', () => ({ submitToGallery: vi.fn() }));
vi.mock('@/utils/downloadUtils', () => ({ prepareDownload: vi.fn(), triggerShare: vi.fn(), triggerDownload: vi.fn() }));
vi.mock('@/utils/formatters', () => ({ formatPriceFromRial: vi.fn() }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => { resolve = settle; });
  return { promise, resolve };
}
const complete = (taskId: string, imageId = 42, path = 'processed/results/a.jpg') => ({
  success: true, data: { task_id: taskId, status: 'completed', image_id: imageId, image_path: path },
});
const imageResponse = () => ({ ok: true, blob: async () => new Blob(['mock-image'], { type: 'image/jpeg' }) } as Response);
const privateUrl = (path: string) => `https://api.example/api/products/images/${path}`;
const createObjectURL = vi.fn();
const revokeObjectURL = vi.fn();
const accepted = (taskId: string) => ({ success: true, data: { task_id: taskId } });
const progress = (product = 'a') => `/try-on/${product}/progress`;
const result = (product = 'a') => `/try-on/${product}/result`;
const key = (product = 'a') => `homa_tryon_v2:${JSON.stringify([io.owner, product])}`;
const store = (payload: unknown, product?: string) => sessionStorage.setItem(key(product), JSON.stringify(payload));
const read = (product?: string) => JSON.parse(sessionStorage.getItem(key(product)) ?? 'null');

let navigate: ReturnType<typeof useNavigate>;
let select: ReturnType<typeof useTryOnFlow>['flow']['select'];
let container: HTMLDivElement;
let root: Root;
let serial = 0;

function Harness({ product }: { product: string }) {
  navigate = useNavigate();
  select = useTryOnFlow(product).flow.select;
  const { pathname, search } = useLocation();
  return <div data-location={`${pathname}${search}`} />;
}
function render(entry: string, product = 'a') {
  root.render(<AppProviders><MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Harness product={product} />
    <Routes>
      <Route path="/try-on/:productId/upload" element={<TryOnUploadPage />} />
      <Route path="/try-on/:productId/progress" element={<TryOnProgressPage />} />
      <Route path="/try-on/:productId/result" element={<TryOnResultPage />} />
      <Route path="*" element={null} />
    </Routes>
  </MemoryRouter></AppProviders>);
}
const location = () => container.querySelector('[data-location]')?.getAttribute('data-location');
async function go(path: string) { await act(async () => navigate(path)); }
async function choose() {
  await act(async () => { select(new File(['fixture'], 'room.jpg', { type: 'image/jpeg' }), '7'); });
}
async function retry() {
  const button = [...container.querySelectorAll('button')].find((item) => item.textContent?.includes('common.retry'));
  expect(button).toBeDefined();
  await act(async () => { button!.click(); });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.startsWith(privateUrl('processed/')) || url.startsWith('data:image/jpeg;base64,')) return imageResponse();
    throw new Error('Unexpected fetch');
  }));
  createObjectURL.mockReset().mockReturnValue('blob:mock-image');
  revokeObjectURL.mockReset();
  vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL }));
  localStorage.clear();
  setStoredTokens({ access: 'mock-access', refresh: 'mock-refresh' });
  io.owner = `account-${++serial}`;
  io.loggedIn = true;
  io.initialized = true;
  io.cachedProduct = null;
  io.upload.mockReset();
  io.login.mockReset();
  io.authSuccess.mockReset();
  vi.mocked(prepareDownload).mockReset();
  vi.mocked(triggerDownload).mockReset();
  vi.mocked(triggerShare).mockReset();
  io.setProduct.mockReset();
  io.fetchProduct.mockReset().mockReturnValue(new Promise(() => {}));
  io.get.mockReset();
  io.wake.mockReset();
  io.convert.mockReset().mockImplementation(async (file: File) => file);
  sessionStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  for (const [url] of vi.mocked(fetch).mock.calls) {
    expect(url).toMatch(/^(https:\/\/api\.example\/api\/products\/images\/processed\/|data:image\/jpeg;base64,)/);
  }
  vi.unstubAllGlobals();
});

describe('product-scoped Try-On lifecycle', () => {
  it('resumes a stored job after auth initializes, even without the original file', async () => {
    const request = deferred<ReturnType<typeof complete>>();
    io.get.mockReturnValue(request.promise);
    io.initialized = false;
    store({ taskId: 'known', size: '7', result: null });
    await act(async () => render(progress()));
    expect(io.get).not.toHaveBeenCalled();
    expect(location()).toBe(progress());
    io.initialized = true;
    await act(async () => render(progress()));
    expect(io.get).toHaveBeenCalledExactlyOnceWith('/products/tasks/known/status/', undefined, { authSessionId: io.owner });
    expect(io.upload).not.toHaveBeenCalled();
    await act(async () => request.resolve(complete('known')));
    expect(location()).toBe(`${result()}?resultId=42&path=processed%2Fresults%2Fa.jpg`);
    expect(read()).toMatchObject({ taskId: null, result: { imageId: 42, imagePath: 'processed/results/a.jpg' } });
  });

  it('detaches when leaving, keeps the known job, and resumes on return', async () => {
    const request = deferred<ReturnType<typeof complete>>();
    io.get.mockReturnValueOnce(request.promise).mockResolvedValueOnce(complete('known'));
    store({ taskId: 'known' });
    await act(async () => render(progress()));
    await go('/explore');
    await act(async () => request.resolve(complete('known')));
    expect(location()).toBe('/explore');
    expect(io.get).toHaveBeenCalledTimes(1);
    expect(read().taskId).toBe('known');
    await go(progress());
    expect(io.get).toHaveBeenCalledTimes(2);
    expect(location()).toContain(`${result()}?resultId=42`);
    expect(io.upload).not.toHaveBeenCalled();
  });

  it('reattaches to the in-flight status request instead of issuing a second one', async () => {
    const request = deferred<ReturnType<typeof complete>>();
    io.get.mockReturnValue(request.promise);
    store({ taskId: 'known' });
    await act(async () => render(progress()));
    await go('/explore');
    await go(progress());
    expect(io.get).toHaveBeenCalledTimes(1);
    await act(async () => request.resolve(complete('known')));
    expect(location()).toContain(`${result()}?resultId=42`);
  });

  it('stops polling when a detached realtime wait wakes up', async () => {
    const wake = deferred<null>();
    io.get.mockResolvedValue({ success: true, data: { task_id: 'known', status: 'pending' } });
    io.wake.mockReturnValue(wake.promise);
    store({ taskId: 'known' });
    await act(async () => render(progress()));
    expect(io.wake).toHaveBeenCalledExactlyOnceWith('try_on', 'known', 5000);
    await go('/explore');
    await act(async () => wake.resolve(null));
    expect(io.get).toHaveBeenCalledTimes(1);
    expect(read().taskId).toBe('known');
  });

  it('retains the job ID when submission resolves off-route, without polling or navigating', async () => {
    const submission = deferred<ReturnType<typeof accepted>>();
    io.upload.mockReturnValue(submission.promise);
    io.get.mockResolvedValue(complete('uploaded'));
    await act(async () => render('/explore'));
    await choose();
    await go(progress());
    expect(io.upload.mock.calls[0][3]).toEqual({ variant_id: '7' });
    await go('/explore');
    await act(async () => submission.resolve(accepted('uploaded')));
    expect(location()).toBe('/explore');
    expect(io.get).not.toHaveBeenCalled();
    expect(read().taskId).toBe('uploaded');
    await go(progress());
    expect(io.upload).toHaveBeenCalledTimes(1);
    expect(location()).toContain(`${result()}?resultId=42`);
  });

  it('ignores a prior product response after the route parameter changes', async () => {
    const aRequest = deferred<ReturnType<typeof complete>>();
    const bRequest = deferred<ReturnType<typeof complete>>();
    io.get.mockReturnValueOnce(aRequest.promise).mockReturnValueOnce(bRequest.promise);
    store({ taskId: 'job-a' });
    store({ taskId: 'job-b' }, 'b');
    await act(async () => render(progress()));
    await go(progress('b'));
    await act(async () => aRequest.resolve(complete('job-a', 10)));
    expect(location()).toBe(progress('b'));
    expect(read('b').taskId).toBe('job-b');
    await act(async () => bRequest.resolve(complete('job-b', 20, 'processed/b.jpg')));
    expect(location()).toContain(`${result('b')}?resultId=20`);
    expect(read('b').result.imagePath).toBe('processed/b.jpg');
  });

  it('does not apply an old account result or resume its job under a new account', async () => {
    const request = deferred<ReturnType<typeof complete>>();
    io.get.mockReturnValue(request.promise);
    store({ taskId: 'known' });
    const oldKey = key();
    await act(async () => render(progress()));
    io.owner = 'replacement';
    await act(async () => request.resolve(complete('known')));
    await act(async () => render(progress()));
    expect(location()).toBe('/try-on/a/upload');
    expect(JSON.parse(sessionStorage.getItem(oldKey)!).taskId).toBe('known');
    expect(io.get).toHaveBeenCalledTimes(1);
    expect(io.upload).not.toHaveBeenCalled();
  });

  it('retries status, not upload, when a known job has an incomplete result', async () => {
    store({ taskId: 'known' });
    io.get.mockResolvedValueOnce({ success: true, data: { task_id: 'known', status: 'completed', image_id: 42 } });
    io.get.mockResolvedValueOnce(complete('known'));
    await act(async () => render(progress()));
    expect(read().taskId).toBe('known');
    await retry();
    expect(io.upload).not.toHaveBeenCalled();
    expect(io.get).toHaveBeenCalledTimes(2);
    expect(location()).toContain(`${result()}?resultId=42`);
  });

  it('allows a new upload after definitive failure and ignores the prior upload callback', async () => {
    const second = deferred<ReturnType<typeof accepted>>();
    io.upload.mockResolvedValueOnce(accepted('first')).mockReturnValueOnce(second.promise);
    io.get.mockResolvedValueOnce({ success: true, data: { task_id: 'first', status: 'failed' } });
    io.get.mockResolvedValueOnce(complete('second'));
    await act(async () => render('/explore'));
    await choose();
    await go(progress());
    expect(read().taskId).toBeNull();
    await retry();
    await act(async () => io.upload.mock.calls[0][4](95));
    expect(container.querySelector('output')?.textContent).toBe('0');
    await act(async () => io.upload.mock.calls[1][4](40));
    expect(container.querySelector('output')?.textContent).toBe('40');
    await act(async () => second.resolve(accepted('second')));
    expect(location()).toContain(`${result()}?resultId=42`);
  });

  it('drops a submission acknowledgement received after an account switch', async () => {
    const submission = deferred<ReturnType<typeof accepted>>();
    io.upload.mockReturnValue(submission.promise);
    await act(async () => render('/explore'));
    await choose();
    await go(progress());
    expect(io.upload).toHaveBeenCalledTimes(1);
    const oldKey = key();
    io.owner = 'replacement';
    await act(async () => submission.resolve(accepted('old-job')));
    expect(JSON.parse(sessionStorage.getItem(oldKey)!).taskId).toBeNull();
    expect(io.get).not.toHaveBeenCalled();
  });

  it('never sends the converted photo if auth changes during conversion', async () => {
    const conversion = deferred<File>();
    io.convert.mockReturnValue(conversion.promise);
    await act(async () => render('/explore'));
    await choose();
    await go(progress());
    io.owner = 'replacement';
    await act(async () => conversion.resolve(new File(['converted'], 'converted.jpg', { type: 'image/jpeg' })));
    expect(io.upload).not.toHaveBeenCalled();
    expect(io.get).not.toHaveBeenCalled();
  });

  it('does not send a photo when leaving while the conversion is pending', async () => {
    const conversion = deferred<File>();
    io.convert.mockReturnValue(conversion.promise);
    await act(async () => render('/explore'));
    await choose();
    await go(progress());
    await go('/explore');
    await act(async () => conversion.resolve(new File(['converted'], 'converted.jpg', { type: 'image/jpeg' })));
    expect(io.upload).not.toHaveBeenCalled();
    expect(location()).toBe('/explore');
  });

  it.each([
    ['transformed variants', { variants: [{ id: 7, labelFa: 'کوچک' }, { id: 9, labelFa: 'بزرگ' }] }],
    ['raw variants', { variants: [{ id: 7, label_fa: 'کوچک' }, { id: 9, label_fa: 'بزرگ' }] }],
    ['transformed size fields', { availableSizes: ['7', '9'], availableSizesDisplay: ['کوچک', 'بزرگ'] }],
    ['raw size fields', { available_sizes: ['7', '9'], available_sizes_display: ['کوچک', 'بزرگ'] }],
  ] as const)('shows labels and submits the selected ID from %s', async (_format, fields) => {
    io.cachedProduct = { id: 'a', name: 'Test product', ...fields };
    io.upload.mockReturnValue(new Promise(() => {}));
    await act(async () => render('/try-on/a/upload'));
    const input = container.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(input, 'files', { value: [new File(['fixture'], 'room.jpg', { type: 'image/jpeg' })] });
    await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    const options = [...container.querySelectorAll('button')].filter(button => ['کوچک', 'بزرگ'].includes(button.textContent ?? ''));
    expect(options.map(button => button.textContent)).toEqual(['کوچک', 'بزرگ']);
    await act(async () => { options[1].click(); });
    expect(location()).toBe(progress());
    expect(io.upload.mock.calls[0][3]).toEqual({ variant_id: '9' });
  });

  it('shows upload authentication and ignores an auth callback after leaving', async () => {
    io.loggedIn = false;
    io.fetchProduct.mockResolvedValue({ success: true, data: { uniqueLink: 'a', name: 'Mock product' } });
    await act(async () => render('/try-on/a/upload'));
    const chooser = [...container.querySelectorAll('button')].find((item) => item.textContent?.includes('tryOn.upload.gallery'));
    expect(chooser?.disabled).toBe(false);
    await act(async () => { chooser!.click(); });
    expect(container.querySelector('[data-auth-modal]')).not.toBeNull();
    expect(container.querySelector('a[href="/explore"]')?.textContent).toBe('nav.explore');
    const stale = io.authSuccess.mock.lastCall![0];
    await go('/explore');
    await act(async () => stale({}, {}));
    expect(io.login).not.toHaveBeenCalled();
    expect(io.upload).not.toHaveBeenCalled();
  });

  it('offers to resume an unresolved job from Upload without starting another', async () => {
    store({ taskId: 'known' });
    io.get.mockReturnValue(new Promise(() => {}));
    await act(async () => render('/try-on/a/upload'));
    const resume = container.querySelector<HTMLAnchorElement>(`a[href="${progress()}"]`);
    expect(resume?.textContent).toBe('redesignJourney.retry');
    expect(container.querySelector('[data-ph-capture-attribute-action="select_gallery"]')).toBeNull();
    await act(async () => { resume!.click(); });
    expect(location()).toBe(progress());
    expect(io.get).toHaveBeenCalledTimes(1);
    expect(io.upload).not.toHaveBeenCalled();
  });

  it('does not borrow a stored result from another product and honors a direct URL', async () => {
    store({ result: { imageId: 1, imagePath: 'processed/old.jpg' } });
    await act(async () => render(result('b')));
    expect(container.textContent).toContain('tryOn.result.notFoundTitle');
    await go(`${result('b')}?resultId=9&path=processed%2Fdirect.jpg`);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(privateUrl('processed/direct.jpg'), {
      headers: { Authorization: 'Bearer mock-access', 'X-Homa-Session': localStorage.getItem('homa_session_id') },
      signal: expect.any(AbortSignal), cache: 'no-store', redirect: 'error',
    });
    expect(container.querySelectorAll('img[src="blob:mock-image"]')).toHaveLength(2);
    expect(container.querySelector(`img[src="${privateUrl('processed/direct.jpg')}"]`)).toBeNull();
    await go('/explore');
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:mock-image');
    expect(io.get).not.toHaveBeenCalled();
    expect(io.upload).not.toHaveBeenCalled();
  });

  it('authenticates a refreshed cached result after session initialization', async () => {
    store({ result: { imageId: 42, imagePath: 'processed/refreshed.jpg' } });
    io.initialized = false;
    await act(async () => render(`${result()}?resultId=42`));
    expect(fetch).not.toHaveBeenCalled();
    io.initialized = true;
    await act(async () => render(`${result()}?resultId=42`));
    expect(fetch).toHaveBeenCalledExactlyOnceWith(privateUrl('processed/refreshed.jpg'), {
      headers: { Authorization: 'Bearer mock-access', 'X-Homa-Session': localStorage.getItem('homa_session_id') },
      signal: expect.any(AbortSignal), cache: 'no-store', redirect: 'error',
    });
    expect(container.querySelector('img[src="blob:mock-image"]')).not.toBeNull();
  });

  it('aborts an old image body and does not display or allocate its late result', async () => {
    const oldBody = deferred<Blob>();
    const body = vi.fn(() => oldBody.promise);
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, blob: body } as unknown as Response);
    await act(async () => render(`${result()}?path=processed%2Fold.jpg`));
    expect(body).toHaveBeenCalledOnce();
    const signal = vi.mocked(fetch).mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);
    await go(`${result()}?path=processed%2Fnew.jpg`);
    expect(signal?.aborted).toBe(true);
    await act(async () => oldBody.resolve(new Blob(['stale'])));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(container.querySelector('img[src="blob:mock-image"]')).not.toBeNull();
  });

  it('discards a late image from a replaced auth session even before a rerender', async () => {
    const response = deferred<Response>();
    vi.mocked(fetch).mockReturnValueOnce(response.promise);
    await act(async () => render(`${result()}?path=processed%2Fprivate.jpg`));
    io.owner = 'replacement';
    setStoredTokens({ access: 'replacement-access', refresh: 'replacement-refresh' });
    await act(async () => response.resolve(imageResponse()));
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(container.querySelector('img[src="blob:mock-image"]')).toBeNull();
  });

  it('renders a fresh presigned URL directly without a bearer fetch', async () => {
    const signed = 'https://media.example/result.jpg?signature=fixture';
    store({ taskId: 'known' });
    const response = complete('known');
    io.get.mockResolvedValue({ ...response, data: { ...response.data, image_url: signed } });
    await act(async () => render(progress()));
    expect(container.querySelector(`img[src="${signed}"]`)).not.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('feeds the authenticated blob into the existing two-phase share/download flow', async () => {
    const data = { blobUrl: 'blob:prepared', filename: 'result.png', cleanup: vi.fn() };
    vi.mocked(prepareDownload).mockResolvedValue({ success: true, data });
    vi.mocked(triggerShare).mockResolvedValue(false);
    await act(async () => render(`${result()}?path=processed%2Fdownload.jpg`));
    const download = container.querySelector<HTMLButtonElement>('button[aria-label="tryOn.result.saveImage"]');
    await act(async () => download!.click());
    expect(prepareDownload).toHaveBeenCalledExactlyOnceWith({ imageUrl: 'blob:mock-image', useAuth: false, filename: expect.stringMatching(/^homa-tryon-/) });
    const save = [...container.querySelectorAll('button')].find((button) => button.textContent === 'tryOn.result.saveImage');
    await act(async () => save!.click());
    expect(triggerShare).toHaveBeenCalledExactlyOnceWith(data);
    expect(triggerDownload).toHaveBeenCalledExactlyOnceWith(data);
    expect(data.cleanup).not.toHaveBeenCalled(); // The download helper owns cleanup after clicking.
    await act(async () => download!.click());
    await go('/explore');
    expect(data.cleanup).toHaveBeenCalledOnce();
  });

  it('removes a draft at its expiration while keeping its task metadata', async () => {
    vi.useFakeTimers();
    try {
      store({ taskId: 'known', fileExpiresAt: Date.now() + 100 });
      sessionStorage.setItem(`${key()}:file`, 'fixture');
      await act(async () => render('/explore', 'b'));
      expect(sessionStorage.getItem(`${key()}:file`)).not.toBeNull();
      await act(async () => { vi.advanceTimersByTime(100); });
      expect(sessionStorage.getItem(`${key()}:file`)).toBeNull();
      expect(read().taskId).toBe('known');
    } finally {
      vi.useRealTimers();
    }
  });

  it('prunes expired and foreign photos on cold start outside Try-On without dropping tasks', async () => {
    const draft = (product: string, fileExpiresAt: number, taskId?: string) => {
      store({ taskId, fileExpiresAt }, product);
      sessionStorage.setItem(`${key(product)}:file`, 'fixture');
      return key(product);
    };
    const foreign = draft('a', Date.now() + 60_000, 'foreign-task');
    io.owner = 'replacement';
    const current = draft('b', Date.now() + 60_000, 'matching-task');
    const expired = draft('c', Date.now() - 1, 'recoverable-task');
    sessionStorage.setItem('homa_tryon_file', 'legacy');
    sessionStorage.setItem('unrelated:file', 'unrelated');
    await act(async () => root.render(<AppProviders><main>Outside Try-On</main></AppProviders>));
    expect(container.textContent).toBe('Outside Try-On');
    expect(sessionStorage.getItem(`${foreign}:file`)).toBeNull();
    expect(sessionStorage.getItem(`${expired}:file`)).toBeNull();
    expect(sessionStorage.getItem('homa_tryon_file')).toBe('legacy');
    expect(sessionStorage.getItem(`${current}:file`)).toBe('fixture');
    expect(sessionStorage.getItem('unrelated:file')).toBe('unrelated');
    expect(read('b').taskId).toBe('matching-task');
    expect(read('c').taskId).toBe('recoverable-task');
    expect(JSON.parse(sessionStorage.getItem(foreign)!).taskId).toBe('foreign-task');
    io.get.mockReturnValue(new Promise(() => {}));
    await act(async () => render(progress('c')));
    expect(io.get).toHaveBeenCalledExactlyOnceWith('/products/tasks/recoverable-task/status/', undefined, { authSessionId: io.owner });
    expect(io.upload).not.toHaveBeenCalled();
  });

  it.each([AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, 'storage'])('prunes only photos on %s outside Try-On', async event => {
    const old = key();
    store({ taskId: 'running', fileExpiresAt: Date.now() + 60_000 });
    sessionStorage.setItem(`${old}:file`, 'fixture');
    await act(async () => root.render(<AppProviders><main /></AppProviders>));
    expect(sessionStorage.getItem(`${old}:file`)).toBe('fixture');
    io.owner = 'replacement';
    window.dispatchEvent(event === 'storage' ? new StorageEvent(event, { key: AUTH_SESSION_KEY }) : new Event(event));
    expect(sessionStorage.getItem(`${old}:file`)).toBeNull();
    expect(JSON.parse(sessionStorage.getItem(old)!).taskId).toBe('running');
  });

  it('persists only small drafts and deletes only the completed photo', async () => {
    const request = deferred<ReturnType<typeof complete>>();
    io.upload.mockResolvedValue(accepted('known'));
    io.get.mockReturnValue(request.promise);
    await act(async () => render('/explore', 'b'));
    await choose();
    await vi.waitFor(() => expect(sessionStorage.getItem(`${key('b')}:file`)).not.toBeNull());
    await act(async () => render('/explore'));
    await act(async () => { select(new File([new Uint8Array(1024 * 1024 + 1)], 'large.jpg'), '7'); });
    expect(read().fileExpiresAt).toBeUndefined();
    expect(sessionStorage.getItem(`${key()}:file`)).toBeNull();
    await choose();
    await vi.waitFor(() => expect(sessionStorage.getItem(`${key()}:file`)).not.toBeNull());
    await go(progress());
    await act(async () => request.resolve(complete('known')));
    expect(read().result.imageId).toBe(42);
    expect(read().fileExpiresAt).toBeUndefined();
    expect(sessionStorage.getItem(`${key()}:file`)).toBeNull();
    expect(sessionStorage.getItem(`${key('b')}:file`)).not.toBeNull();
  });

  it('resolves full, path-only, matching ID-only, and cached links without mixing unrelated IDs and paths', () => {
    const cached = { imageId: 42, imagePath: 'processed/a.jpg', imageUrl: '/cached' };
    const resolve = (query: string) => resolveTryOnResult(new URLSearchParams(query), cached);
    expect(resolve('')).toEqual(cached);
    expect(resolve('resultId=42')).toEqual(cached);
    expect(resolve('resultId=7')).toBeNull();
    expect(resolve('path=processed%2Fa.jpg')).toEqual(cached);
    expect(resolve('path=processed%2Fb.jpg')).toMatchObject({ imageId: null, imagePath: 'processed/b.jpg' });
    expect(resolve('resultId=7&path=processed%252Fb.jpg')).toMatchObject({ imageId: 7, imagePath: 'processed/b.jpg' });
    expect(resolve('resultId=42&path=processed%2Fb%25.jpg')).toMatchObject({ imageId: 42, imagePath: 'processed/b%.jpg' });
    expect(resolve('path=..%2F..%2Fusers%2Fprofile')).toBeNull();
  });
});
