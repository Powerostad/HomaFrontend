// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BasketPage } from '@/pages/Basket';
import type { CheckoutResult } from '@/types/basket';
import { BasketSheet } from './BasketSheet';
import { useBasketCheckout } from './useBasketCheckout';

const mocks = vi.hoisted(() => ({
  checkout: vi.fn(), confirmCheckout: vi.fn(), trackEvent: vi.fn(), toastError: vi.fn(),
  owner: 'guest:initial', itemCount: 1, useDrawer: () => ({ isOpen: true, closeBasket: () => {} }),
}));

vi.mock('@/context/AppProviders', () => ({ useBasket: () => ({
  basket: { shop_groups: [{ shop_id: 7, shop_name: 'Shop', items: [], subtotal_rial: 100 }] },
  itemCount: mocks.itemCount, totalRial: 100, isLoading: false, isMutating: false,
  ...mocks.useDrawer(),
  checkout: mocks.checkout, confirmCheckout: mocks.confirmCheckout,
}) }));
vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/Footer', () => ({ Footer: () => null }));
vi.mock('@/utils/analytics', () => ({ trackEvent: mocks.trackEvent }));
vi.mock('@/utils/formatters', () => ({ formatPriceFromRial: String, toLocalizedDigits: String }));
vi.mock('@/utils/apiClient', () => ({
  apiConfig: { baseURL: 'https://api.example.test' },
  AUTH_LOGIN_EVENT: 'auth:login-success', AUTH_LOGOUT_EVENT: 'auth:forced-logout',
  getAuthSessionId: () => mocks.owner, isAuthStorageKey: (key: string) => key === 'auth',
}));
vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/i18n/siteCopy', () => ({ useSiteTranslation: () => ({
  siteText: (text: string) => text, siteValue: (value: unknown) => value, siteDirection: () => 'rtl',
}) }));

const noLinks: CheckoutResult = {
  shops: [], total_items: 0, total_shops: 0, requires_review: false, changes: [],
};
const review: CheckoutResult = {
  ...noLinks, requires_review: true,
  changes: [{ basket_item_id: 'one', product_name: 'Test chair', change_type: 'price', old_price_rial: 100, new_price_rial: 150 }],
};
const withLinks: CheckoutResult = {
  ...noLinks, total_items: 1, total_shops: 1,
  shops: [{ shop_id: 7, shop_name: 'Shop', items: [{
    basket_item_id: 'one', click_event_id: 'event-one', tracking_url: '',
    product_name: 'Test chair', snapshot_price_rial: 150, quantity: 1,
  }] }],
};
const trackingUrl = 'https://api.example.test/tracking/go/event-one/';

let root: Root;
let container: HTMLDivElement;
const render = (Entry: React.ComponentType) => act(async () => root.render(
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Entry /></MemoryRouter>,
));
const buttonNamed = (name: string) => {
  const scope = document.querySelector('[data-slot="dialog-content"]') ?? document;
  const button = [...scope.querySelectorAll('button')].find(element => element.textContent?.trim() === name);
  expect(button, name).toBeDefined();
  return button!;
};
const click = (name: string) => act(async () => {
  const button = buttonNamed(name);
  button.focus();
  button.click();
});
// Radix defers close autofocus until after the focus scope unmounts.
const settleCloseFocus = () => act(async () => {
  await new Promise(resolve => setTimeout(resolve, 0));
});
const changeIdentity = () => act(async () => {
  mocks.owner = 'authenticated:new';
  window.dispatchEvent(new Event('auth:login-success'));
});

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.resetAllMocks();
  mocks.owner = 'guest:initial';
  mocks.itemCount = 1;
  mocks.useDrawer = () => ({ isOpen: true, closeBasket: () => {} });
  mocks.confirmCheckout.mockResolvedValue(undefined);
  vi.spyOn(window, 'open').mockReturnValue(null);
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe.each([['page', BasketPage], ['drawer', BasketSheet]] as const)('%s checkout', (_, Entry) => {
  it('reviews a zero-link quote and accepts only the original shop scope', async () => {
    let resolve!: (result: CheckoutResult) => void;
    mocks.checkout.mockResolvedValueOnce(review).mockReturnValueOnce(new Promise<CheckoutResult>(done => { resolve = done; }));
    await render(Entry);
    const opener = buttonNamed('basket.checkoutShop');
    await click('basket.checkoutShop');
    expect(document.body.textContent).toContain('basket.reviewTitle');
    expect(mocks.checkout).toHaveBeenCalledTimes(1);
    await click('basket.reviewConfirm');
    await settleCloseFocus();
    expect(document.activeElement).toBe(buttonNamed('basket.reviewConfirm'));
    await act(async () => resolve(withLinks));
    await settleCloseFocus();
    expect(document.querySelector('[data-slot="dialog-content"]')?.contains(document.activeElement)).toBe(true);
    expect(mocks.checkout.mock.calls).toEqual([[undefined, 7, false], [undefined, 7, true]]);
    expect(document.querySelector(`a[href="${trackingUrl}"]`)).not.toBeNull();
    expect(document.querySelector('[data-slot="dialog-content"]')?.textContent).not.toContain('basket.clearAll');
    await click('basket.openAllShops');
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
    await click('common.close');
    await settleCloseFocus();
    expect(document.activeElement).toBe(opener);
  });

  it('cancels review without accepting or confirming', async () => {
    mocks.checkout.mockResolvedValue(review);
    await render(Entry);
    const opener = buttonNamed('basket.checkout');
    await click('basket.checkout');
    await click('common.close');
    await settleCloseFocus();
    expect(document.activeElement).toBe(opener);
    expect(document.body.textContent).not.toContain('basket.reviewTitle');
    expect(mocks.checkout).toHaveBeenCalledTimes(1);
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });

  it.each([
    ['basket.checkout', 'no links', { ...noLinks, total_items: 1 }],
    ['basket.checkoutShop', 'failure', null],
    ['basket.checkout', 'rejection', new Error('checkout failed')],
  ] as const)('keeps focus on %s through initial %s', async (name, _, result) => {
    let complete!: () => void;
    mocks.checkout.mockReturnValueOnce(new Promise<CheckoutResult | null>((resolve, reject) => {
      complete = () => result instanceof Error ? reject(result) : resolve(result);
    }));
    await render(Entry);
    const opener = buttonNamed(name);
    await click(name);
    expect(opener.disabled).toBe(false);
    expect(opener.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(opener);
    await act(async () => opener.click());
    expect(mocks.checkout).toHaveBeenCalledTimes(1);
    await act(async () => complete());
    expect(document.activeElement).toBe(opener);
    expect(opener.getAttribute('aria-disabled')).toBe('false');
    expect(document.body.textContent).not.toContain('basket.checkoutTitle');
    expect(window.open).not.toHaveBeenCalled();
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });

  it.each([['blocked', false], ['rejected', true]])('keeps individual tracked links after a %s popup and requires a separate confirmation', async (_, throws) => {
    if (throws) vi.mocked(window.open).mockImplementationOnce(() => { throw new Error('Rejected'); });
    mocks.checkout.mockResolvedValue(withLinks);
    await render(Entry);
    await click('basket.checkout');
    expect(window.open).not.toHaveBeenCalled();
    await click('basket.openAllShops');
    expect(window.open).toHaveBeenCalledWith(trackingUrl, '_blank', 'noopener');
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
    const link = document.querySelector<HTMLAnchorElement>(`a[href="${trackingUrl}"]`)!;
    expect(link.target).toBe('_blank');
    await act(async () => {
      link.addEventListener('click', event => event.preventDefault());
      link.click();
      link.click();
    });
    expect(mocks.trackEvent.mock.calls).toEqual([['basket_item_clicked_through', { basket_item_id: 'one' }]]);
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
    await click('basket.clearAll');
    expect(mocks.confirmCheckout).toHaveBeenCalledTimes(1);
  });

  it('can dismiss the merchant links without confirming', async () => {
    mocks.checkout.mockResolvedValue(withLinks);
    await render(Entry);
    const opener = buttonNamed('basket.checkout');
    await click('basket.checkout');
    await click('basket.openAllShops');
    await click('common.close');
    await settleCloseFocus();
    expect(document.activeElement).toBe(opener);
    expect(document.querySelector(`a[href="${trackingUrl}"]`)).toBeNull();
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });

  it('moves focus to the basket heading when clearing removes the checkout button', async () => {
    mocks.checkout.mockResolvedValue(withLinks);
    mocks.confirmCheckout.mockImplementation(async () => { mocks.itemCount = 0; });
    await render(Entry);
    const opener = buttonNamed('basket.checkout');
    await click('basket.checkout');
    await click('basket.clearAll');
    await settleCloseFocus();
    expect(opener.isConnected).toBe(false);
    expect(document.activeElement).toBe([...document.querySelectorAll('h1,h2')].find(
      heading => heading.textContent?.trim() === 'basket.title',
    ));
  });

  it('recovers from a rejected checkout without confirming', async () => {
    mocks.checkout.mockRejectedValueOnce(new Error('checkout failed')).mockResolvedValueOnce(withLinks);
    await render(Entry);
    await click('basket.checkout');
    expect(document.body.textContent).not.toContain('basket.checkoutTitle');
    expect(mocks.toastError).toHaveBeenCalledWith('errors.general');
    await click('basket.checkout');
    expect(document.body.textContent).toContain('basket.checkoutTitle');
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });

  it.each([['review', review], ['merchant links', withLinks]] as const)('discards displayed %s after identity changes', async (_, result) => {
    mocks.checkout.mockResolvedValue(result);
    await render(Entry);
    await click('basket.checkout');
    expect(document.querySelector('[data-slot="dialog-content"]')).not.toBeNull();
    await changeIdentity();
    expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
    expect(window.open).not.toHaveBeenCalled();
    expect(mocks.checkout).toHaveBeenCalledTimes(1);
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });

  it('ignores a late response from the previous identity', async () => {
    let resolve!: (result: CheckoutResult) => void;
    mocks.checkout.mockReturnValueOnce(new Promise<CheckoutResult>(done => { resolve = done; }));
    await render(Entry);
    await click('basket.checkout');
    await changeIdentity();
    await act(async () => resolve(withLinks));
    expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
    expect(mocks.confirmCheckout).not.toHaveBeenCalled();
  });
});

it.each([['review', review], ['merchant links', withLinks]] as const)('does not open %s after the drawer closes', async (_, result) => {
  mocks.useDrawer = function useDrawer() {
    const [isOpen, setOpen] = useState(true);
    return { isOpen, closeBasket: () => setOpen(false) };
  };
  let resolve!: (value: CheckoutResult) => void;
  mocks.checkout.mockReturnValueOnce(new Promise<CheckoutResult>(done => { resolve = done; }));
  await render(BasketSheet);
  await click('basket.checkout');
  await click('بستن');
  await settleCloseFocus();
  expect(document.querySelector('[data-slot="sheet-content"]')).toBeNull();
  await act(async () => resolve(result));
  expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
  expect(window.open).not.toHaveBeenCalled();
  expect(mocks.confirmCheckout).not.toHaveBeenCalled();
});

it.each([undefined, 7])('does not check out an explicitly empty selection (shop %s)', async shopId => {
  function EmptySelection() {
    const { start, dialogs } = useBasketCheckout();
    return <><button onClick={event => start(event.currentTarget, { itemIds: [], shopId })}>Empty selection</button>{dialogs}</>;
  }
  mocks.checkout.mockResolvedValue(withLinks);
  await render(EmptySelection);
  await click('Empty selection');
  expect(mocks.checkout).not.toHaveBeenCalled();
  expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
});

it('takes a snapshot of selected items for review and never confirms the whole basket', async () => {
  const itemIds = ['one'];
  function SelectedCheckout() {
    const { start, dialogs } = useBasketCheckout();
    return <><button onClick={event => start(event.currentTarget, { itemIds })}>Selected checkout</button>{dialogs}</>;
  }
  mocks.checkout.mockResolvedValueOnce(review).mockResolvedValueOnce(withLinks);
  await render(SelectedCheckout);
  await click('Selected checkout');
  itemIds.push('two');
  await click('basket.reviewConfirm');
  expect(mocks.checkout.mock.calls).toEqual([[['one'], undefined, false], [['one'], undefined, true]]);
  expect(document.querySelector(`a[href="${trackingUrl}"]`)).not.toBeNull();
  expect(document.body.textContent).not.toContain('basket.clearAll');
  await click('basket.openAllShops');
  expect(mocks.confirmCheckout).not.toHaveBeenCalled();
});
