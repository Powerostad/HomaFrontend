// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { BasketProvider, useBasket } from './BasketContext';
import { basketService } from '../services/basketService';
import { EMPTY_BASKET } from '../types/basket';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, AUTH_SESSION_KEY } from '../utils/apiClient';

let owner: string;
vi.mock('./AuthContext', () => ({ useAuth: () => ({ isInitialized: true }) }));
vi.mock('../services/basketService', () => ({
  basketService: { fetchBasket: vi.fn(), mergeAnonymousBasket: vi.fn(), addItem: vi.fn(), clearBasket: vi.fn(), checkout: vi.fn() },
}));
vi.mock('../utils/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('../i18n/siteCopy', () => ({ useSiteTranslation: () => ({ siteText: (s: string) => s, siteValue: (v: unknown) => v }) }));
vi.mock('../utils/apiClient', () => ({
  AUTH_LOGIN_EVENT: 'login', AUTH_LOGOUT_EVENT: 'logout', AUTH_SESSION_KEY: 'test-auth-key', getAuthSessionId: () => owner,
  isAuthStorageKey: (key: string | null) => key === null || key.startsWith('test-auth-key'),
}));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
beforeEach(() => {
  owner = 'guest';
  localStorage.setItem('homa_session_id', 'synthetic-session');
});
afterEach(() => { localStorage.clear(); vi.resetAllMocks(); });

const basket = (itemCount: number) => ({ success: true, data: { ...EMPTY_BASKET, item_count: itemCount } });
const fetchBasket = vi.mocked(basketService.fetchBasket);
const mergeBasket = vi.mocked(basketService.mergeAnonymousBasket);
let current: ReturnType<typeof useBasket>;

async function renderBasket() {
  const root = createRoot(document.createElement('div'));
  function Probe() { current = useBasket(); return null; }
  await act(async () => { root.render(<BasketProvider><Probe /></BasketProvider>); });
  return () => act(async () => root.unmount());
}

async function changeOwner(next: string, event: string) {
  await act(async () => {
    owner = next;
    window.dispatchEvent(new CustomEvent(event));
  });
}

it('restores the anonymous server basket after crossing the public/private document boundary', async () => {
  fetchBasket.mockResolvedValue(basket(2));
  const unmount = await renderBasket();
  try {
    expect(current.itemCount).toBe(2);
    expect(fetchBasket).toHaveBeenCalledExactlyOnceWith('guest');
  } finally { await unmount(); }
});

it('merges the guest basket at login without letting a delayed guest fetch replace it', async () => {
  let complete!: (result: ReturnType<typeof basket>) => void;
  fetchBasket.mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
  mergeBasket.mockResolvedValueOnce(basket(4));
  const unmount = await renderBasket();
  try {
    await changeOwner('user', AUTH_LOGIN_EVENT);
    expect(mergeBasket).toHaveBeenCalledExactlyOnceWith('synthetic-session', 'user');
    expect(current.itemCount).toBe(4);
    await act(async () => { complete(basket(2)); });
    expect(current.itemCount).toBe(4);
    expect(current.isLoading).toBe(false);
  } finally { await unmount(); }
});

it('restores the guest basket at logout without waiting for an old merge or running its queued write', async () => {
  fetchBasket.mockResolvedValueOnce(basket(1)).mockResolvedValueOnce(basket(2));
  let finishMerge!: (result: ReturnType<typeof basket>) => void;
  mergeBasket.mockImplementationOnce(() => new Promise(resolve => { finishMerge = resolve; }));
  const unmount = await renderBasket();
  try {
    await changeOwner('user', AUTH_LOGIN_EVENT);
    let queued!: Promise<void>;
    await act(async () => { queued = current.clear(); });
    await changeOwner('next-guest', AUTH_LOGOUT_EVENT);
    expect(current.itemCount).toBe(2);
    expect(current.isMutating).toBe(false);
    await act(async () => { finishMerge(basket(9)); await queued; });
    expect(current.itemCount).toBe(2);
    expect(basketService.clearBasket).not.toHaveBeenCalled();
    expect(fetchBasket).toHaveBeenCalledTimes(2);
  } finally { await unmount(); }
});

it.each([AUTH_SESSION_KEY, `${AUTH_SESSION_KEY}:first-account:credentials`])('ignores a delayed write after an identity-changing storage event (%s)', async key => {
  owner = 'first-account';
  fetchBasket.mockResolvedValueOnce(basket(1)).mockResolvedValueOnce(basket(3));
  let finishWrite!: (result: ReturnType<typeof basket>) => void;
  vi.mocked(basketService.addItem).mockImplementationOnce(() => new Promise(resolve => { finishWrite = resolve; }));
  const unmount = await renderBasket();
  try {
    let pending!: Promise<boolean>;
    await act(async () => { pending = current.addItem({ product_unique_link: 'synthetic', source_context: 'product_page' }); });
    await act(async () => {
      owner = 'replacement';
      window.dispatchEvent(new StorageEvent('storage', { key }));
    });
    expect(current.itemCount).toBe(3);
    await act(async () => { finishWrite(basket(9)); expect(await pending).toBe(false); });
    expect(current.itemCount).toBe(3);
    expect(mergeBasket).not.toHaveBeenCalled();
  } finally { await unmount(); }
});

it('returns no checkout result when the initiating identity has logged out', async () => {
  owner = 'signed-in';
  fetchBasket.mockResolvedValue(basket(0));
  let finishCheckout!: (result: Awaited<ReturnType<typeof basketService.checkout>>) => void;
  vi.mocked(basketService.checkout).mockImplementationOnce(() => new Promise(resolve => { finishCheckout = resolve; }));
  const unmount = await renderBasket();
  try {
    let pending!: ReturnType<typeof current.checkout>;
    await act(async () => { pending = current.checkout(); });
    await changeOwner('next-guest', AUTH_LOGOUT_EVENT);
    await act(async () => {
      finishCheckout({ success: true, data: { total_shops: 0, total_items: 0, shops: [], requires_review: false, changes: [] } });
      expect(await pending).toBeNull();
    });
    expect(current.isMutating).toBe(false);
  } finally { await unmount(); }
});

it.each(['guest', 'signed-in'])('does not reassign queued %s work during an owner transition', async initialOwner => {
  owner = initialOwner;
  fetchBasket.mockResolvedValue(basket(0));
  const add = vi.mocked(basketService.addItem);
  let finish!: (result: ReturnType<typeof basket>) => void;
  add.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const unmount = await renderBasket();
  const input = { product_unique_link: 'synthetic', source_context: 'product_page' } as const;
  try {
    let pending!: Promise<boolean[]>;
    await act(async () => { pending = Promise.all([current.addItem(input), current.addItem(input)]); });
    const next = initialOwner === 'guest' ? 'signed-in' : 'replacement';
    await changeOwner(next, AUTH_LOGOUT_EVENT);
    await act(async () => { finish(basket(2)); expect(await pending).toEqual([false, false]); });
    expect(add).toHaveBeenCalledExactlyOnceWith(input, initialOwner);
    expect(fetchBasket).toHaveBeenLastCalledWith(next);
  } finally { await unmount(); }
});
