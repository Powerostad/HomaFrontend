// @vitest-environment jsdom
import type { BackendGalleryItem } from '@/types/gallery';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GalleryDetailPage from './GalleryDetailPage';
import GalleryPage from './GalleryPage';

const mocks = vi.hoisted(() => ({
  get: vi.fn(), delete: vi.fn(), clipboard: vi.fn(),
  success: vi.fn(), error: vi.fn(), dismiss: vi.fn(),
  t: (key: string) => key,
  user: { id: 'account-a' },
}));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@/utils/apiClient', () => ({
  apiGet: mocks.get, apiDelete: mocks.delete, apiConfig: { baseUrl: '' },
  fetchAuthenticatedImage: vi.fn(),
}));
vi.mock('@/services/studioService', () => ({ normalizeImageUrl: (value: string) => value }));
vi.mock('@/analytics/events', () => ({ trackGalleryShared: vi.fn() }));
vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/SidebarMenu', () => ({ SidebarMenu: () => null }));
vi.mock('@/components/figma/AuthenticatedImage', () => ({ AuthenticatedImage: () => null }));
vi.mock('@/pages/Studio/components/ProductDetailSheet', () => ({ ProductDetailSheet: () => null }));
vi.mock('../RoomRedesign/components/ChatSessionArchive', () => ({ ChatSessionArchive: () => null }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: mocks.t }) }));
vi.mock('@/i18n/siteCopy', () => ({
  siteText: mocks.t,
  useSiteTranslation: () => ({ siteText: mocks.t, siteValue: (value: unknown) => value, siteDirection: () => 'rtl' }),
}));
vi.mock('@/utils/formatters', () => ({
  formatRelativeTime: () => '', formatPriceFromRial: () => '', formatPriceStartingFrom: () => '',
  toLocalizedDigits: String,
}));
vi.mock('sonner', () => ({ toast: { success: mocks.success, error: mocks.error, dismiss: mocks.dismiss } }));

function item(id: string, name: string, type: BackendGalleryItem['type'] = 'tryon'): BackendGalleryItem {
  return {
    id, type, product_name: type === 'tryon' ? name : null, product_category: name,
    product_id: null, product_image_path: null, customer_image_path: '', result_image_path: '',
    score: null, created_at: '2026-11-25T12:00:00Z', claimed_at: null,
  };
}
const chair = item('17', 'Original chair');
const studio = item('81e32121-f92d-421c-bcb1-63f5d8341566', 'Guest room', 'studio');

function page(results: BackendGalleryItem[], hasMore = false) {
  return { success: true, data: { results, next: hasMore ? 'next' : null, count: results.length } };
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

let root: Root;
let container: HTMLDivElement;
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

beforeEach(() => {
  vi.resetAllMocks();
  mocks.user = { id: 'account-a' };
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Unexpected network request'); }));
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: mocks.clipboard } });
  mocks.clipboard.mockResolvedValue(undefined);
  mocks.error.mockReturnValue(1);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
  else Reflect.deleteProperty(navigator, 'clipboard');
  vi.unstubAllGlobals();
});

async function mount(detail?: BackendGalleryItem) {
  await act(async () => root.render(
    <MemoryRouter initialEntries={[detail ? `/account/gallery/${detail.id}` : '/account/gallery']}>
      <Routes>
        <Route path="/account/gallery" element={<GalleryPage />} />
        <Route path="/account/gallery/:id" element={<GalleryDetailPage />} />
      </Routes>
    </MemoryRouter>
  ));
}
async function click(label: string) {
  const button = [...document.querySelectorAll('button')].find(
    node => node.getAttribute('aria-label') === label || node.textContent === label
  );
  expect(button, label).toBeDefined();
  await act(async () => button!.click());
}
async function confirmDelete() {
  const [message, options] = mocks.error.mock.lastCall!;
  expect(message).toBe('gallery.detail.deleteConfirm');
  expect(options.action.label).toBe('common.delete');
  await act(async () => options.action.onClick());
}

const listPath = (tab: string, pageNumber: number) => `/users/gallery/?type=${tab}&page=${pageNumber}&page_size=10`;

describe('gallery actions', () => {
  it('deletes the confirmed card id and type and refreshes the list on success', async () => {
    const pending = deferred<{ success: boolean }>();
    mocks.get.mockResolvedValueOnce(page([chair], true)).mockResolvedValueOnce(page([]));
    mocks.delete.mockReturnValueOnce(pending.promise);
    await mount();
    await click('nav.menu');
    await click('حذف طرح');
    expect(mocks.delete).not.toHaveBeenCalled();
    const [, options] = mocks.error.mock.lastCall!;
    await act(async () => { void options.action.onClick(); });
    expect(mocks.delete).toHaveBeenCalledExactlyOnceWith('/users/gallery/17/?type=tryon');
    expect(container.textContent).toContain('Original chair');
    expect(mocks.success).not.toHaveBeenCalled();
    await act(async () => pending.resolve({ success: true }));
    expect(container.textContent).not.toContain('Original chair');
    expect(mocks.get.mock.calls).toEqual([[listPath('all', 1)], [listPath('all', 1)]]);
    expect(mocks.success).toHaveBeenCalledWith('gallery.detail.deleteSuccess');
  });

  it('does not send a delete request when the confirmation is canceled', async () => {
    mocks.get.mockResolvedValueOnce(page([chair]));
    await mount();
    await click('nav.menu');
    await click('حذف طرح');
    const [, options] = mocks.error.mock.lastCall!;
    await act(async () => options.cancel.onClick());
    expect(mocks.delete).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Original chair');
  });

  it('keeps the card and offers no false success when deletion fails', async () => {
    mocks.get.mockResolvedValueOnce(page([chair]));
    mocks.delete.mockResolvedValueOnce({ success: false });
    await mount();
    await click('nav.menu');
    await click('حذف طرح');
    await confirmDelete();
    expect(container.textContent).toContain('Original chair');
    expect(mocks.get).toHaveBeenCalledTimes(1);
    expect(mocks.error).toHaveBeenLastCalledWith('gallery.deleteError');
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it('deletes a Studio detail using the loaded id/type and returns to the gallery', async () => {
    mocks.get.mockResolvedValueOnce({ success: true, data: studio }).mockResolvedValueOnce(page([]));
    mocks.delete.mockResolvedValueOnce({ success: true });
    await mount(studio);
    await click('common.delete');
    expect(mocks.delete).not.toHaveBeenCalled();
    await confirmDelete();
    expect(mocks.delete).toHaveBeenCalledExactlyOnceWith(`/users/gallery/${studio.id}/?type=studio`);
    expect(container.textContent).toContain('gallery.myGallery');
  });

  it('keeps the detail open and reports a rejected deletion', async () => {
    mocks.get.mockResolvedValueOnce({ success: true, data: studio });
    mocks.delete.mockRejectedValueOnce(new Error('Mocked connection failure'));
    await mount(studio);
    await click('common.delete');
    await confirmDelete();
    expect(container.textContent).toContain('Guest room');
    expect(container.textContent).not.toContain('gallery.myGallery');
    expect(mocks.error).toHaveBeenLastCalledWith('gallery.deleteError');
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it.each(['list', 'detail'] as const)('copies only the public token URL from %s', async surface => {
    const detail = { ...chair, share_token: 'public-share-token' };
    if (surface === 'list') mocks.get.mockResolvedValueOnce(page([chair]));
    mocks.get.mockResolvedValueOnce({ success: true, data: detail });
    await mount(surface === 'detail' ? chair : undefined);
    if (surface === 'list') await click('nav.menu');
    await click(surface === 'list' ? 'اشتراک‌گذاری' : 'common.share');
    expect(mocks.get.mock.lastCall).toEqual(['/users/gallery/17/']);
    if (surface === 'list') {
      expect(mocks.clipboard).not.toHaveBeenCalled();
      await click('common.copy');
    }
    expect(mocks.clipboard).toHaveBeenCalledExactlyOnceWith(`${window.location.origin}/s/public-share-token`);
  });

  it.each(['list', 'detail'] as const)('never copies a private link when %s cannot find a token', async surface => {
    if (surface === 'list') mocks.get.mockResolvedValueOnce(page([chair]));
    mocks.get.mockResolvedValueOnce({ success: true, data: chair });
    await mount(surface === 'detail' ? chair : undefined);
    if (surface === 'list') await click('nav.menu');
    await click(surface === 'list' ? 'اشتراک‌گذاری' : 'common.share');
    expect(mocks.clipboard).not.toHaveBeenCalled();
    if (surface === 'list') {
      expect(document.querySelector('[role="dialog"] [role="alert"]')?.textContent).toBe('errors.shareError');
      expect(document.querySelector('[role="dialog"] input')).toBeNull();
    } else {
      expect(mocks.error).toHaveBeenLastCalledWith('errors.shareError');
    }
  });
});

describe('gallery list sharing', () => {
  const sharedChair = { ...chair, share_token: 'public-share-token' };
  const publicUrl = `${window.location.origin}/s/public-share-token`;
  const shareDialog = () => document.querySelector('[role="dialog"]');

  it('waits for a delayed token and only writes on an explicit copy click', async () => {
    const detail = deferred<{ success: boolean; data: BackendGalleryItem }>();
    mocks.get.mockResolvedValueOnce(page([chair])).mockReturnValueOnce(detail.promise);
    await mount();
    await click('nav.menu');
    await click('اشتراک‌گذاری');
    expect(shareDialog()?.querySelector('[role="status"]')?.textContent).toBe('common.wait');
    expect(shareDialog()?.textContent).not.toContain('common.copy');
    await act(async () => detail.resolve({ success: true, data: sharedChair }));
    expect(shareDialog()?.querySelector('input')?.value).toBe(publicUrl);
    expect(mocks.clipboard).not.toHaveBeenCalled();
    await click('common.copy');
    expect(mocks.clipboard).toHaveBeenCalledExactlyOnceWith(publicUrl);
    expect(mocks.success).toHaveBeenCalledWith('gallery.detail.shareLinkCopied');
  });

  it.each(['unsuccessful', 'rejected'])('offers no URL when the detail request is %s', async failure => {
    mocks.get.mockResolvedValueOnce(page([chair]));
    if (failure === 'rejected') mocks.get.mockRejectedValueOnce(new Error('Mocked connection failure'));
    else mocks.get.mockResolvedValueOnce({ success: false, data: sharedChair });
    await mount();
    await click('nav.menu');
    await click('اشتراک‌گذاری');
    expect(shareDialog()?.querySelector('[role="alert"]')?.textContent).toBe('errors.shareError');
    expect(shareDialog()?.querySelector('input')).toBeNull();
    expect(shareDialog()?.textContent).not.toContain('common.copy');
    expect(mocks.clipboard).not.toHaveBeenCalled();
  });

  it.each(['rejected', 'unavailable'])('retains a selectable public URL when the clipboard is %s', async failure => {
    if (failure === 'rejected') mocks.clipboard.mockRejectedValueOnce(new Error('Clipboard permission denied'));
    else Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    mocks.get.mockResolvedValueOnce(page([sharedChair]));
    await mount();
    await click('nav.menu');
    await click('اشتراک‌گذاری');
    await click('common.copy');
    expect(shareDialog()?.querySelector('[role="alert"]')?.textContent).toBe('tryOn.result.copyLinkFailed');
    const input = shareDialog()?.querySelector('input');
    expect(input?.readOnly).toBe(true);
    expect(input?.value).toBe(publicUrl);
    await act(async () => input!.focus());
    expect(input?.selectionStart).toBe(0);
    expect(input?.selectionEnd).toBe(publicUrl.length);
    expect(mocks.get).toHaveBeenCalledTimes(1);
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it.each(['dialog dismissal', 'tab change', 'account change'])('discards a pending token after %s', async transition => {
    const detail = deferred<{ success: boolean; data: BackendGalleryItem }>();
    mocks.get.mockResolvedValueOnce(page([chair])).mockReturnValueOnce(detail.promise)
      .mockResolvedValueOnce(page([studio]));
    await mount();
    await click('nav.menu');
    await click('اشتراک‌گذاری');
    if (transition === 'dialog dismissal') await click('common.close');
    else if (transition === 'tab change') await click('gallery.sections.studio');
    else {
      mocks.user = { id: 'account-b' };
      await mount();
      expect(container.textContent).not.toContain('Original chair');
    }
    await act(async () => detail.resolve({ success: true, data: sharedChair }));
    expect(shareDialog()).toBeNull();
    expect(mocks.clipboard).not.toHaveBeenCalled();
  });
});

describe('gallery request scoping', () => {
  it('ignores a stale first-page response without clearing the current tab loading state', async () => {
    const stale = deferred<ReturnType<typeof page>>();
    const current = deferred<ReturnType<typeof page>>();
    mocks.get.mockReturnValueOnce(stale.promise).mockReturnValueOnce(current.promise);
    await mount();
    await click('gallery.sections.studio');
    await act(async () => stale.resolve(page([chair], true)));
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Original chair');
    expect(container.textContent).not.toContain('store.loadMore');
    await act(async () => current.resolve(page([studio])));
    expect(container.textContent).toContain('Guest room');
  });

  it('ignores an old tab append after switching tabs', async () => {
    const stale = deferred<ReturnType<typeof page>>();
    mocks.get.mockResolvedValueOnce(page([chair], true)).mockReturnValueOnce(stale.promise)
      .mockResolvedValueOnce(page([studio]));
    await mount();
    await click('store.loadMore');
    await click('gallery.sections.studio');
    await act(async () => stale.resolve(page([item('18', 'Stale second card')], true)));
    expect(container.textContent).toContain('Guest room');
    expect(container.textContent).not.toContain('Stale second card');
    expect(container.textContent).not.toContain('store.loadMore');
  });

  it('preserves existing cards and retries the same page after failure', async () => {
    mocks.get.mockResolvedValueOnce(page([chair], true)).mockResolvedValueOnce({ success: false })
      .mockResolvedValueOnce(page([studio]));
    await mount();
    await click('store.loadMore');
    expect(container.textContent).toContain('Original chair');
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('gallery.errorDescription');
    await click('common.retry');
    expect(mocks.get.mock.calls).toEqual([[listPath('all', 1)], [listPath('all', 2)], [listPath('all', 2)]]);
    expect(container.textContent).toContain('Original chair');
    expect(container.textContent).toContain('Guest room');
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });
});
