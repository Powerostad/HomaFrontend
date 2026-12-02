// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { expect, it } from 'vitest';
import { createPublicI18n } from '@/seo/i18n';
import { HomeStudioExample } from './HomeStudioExample';

it('opens product details on the photo and preserves the complete shopping selection', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(
      <I18nextProvider i18n={createPublicI18n()}><HomeStudioExample /></I18nextProvider>,
    ));
    const markers = host.querySelectorAll<HTMLButtonElement>('.ds-hotspot');
    const products = host.querySelectorAll<HTMLAnchorElement>('.ds-floating-products a');
    expect(markers).toHaveLength(4);
    expect(products).toHaveLength(4);
    expect(products[2].textContent).toContain('در این طرح');
    expect(products[0].textContent).toContain('گزینهٔ مشابه');
    await act(async () => markers[0].click());
    const preview = host.querySelector<HTMLElement>('.ds-hotspot-preview');
    expect(preview?.textContent).toContain('آینه قدی چوبی میلونا');
    expect(preview?.textContent).toContain('قیمت روز در پرشوک');
    expect(preview?.querySelector('a')?.href).toBe(products[0].href);
    expect(markers[0].getAttribute('aria-expanded')).toBe('true');
    await act(async () => markers[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(host.querySelector('.ds-hotspot-preview')).toBeNull();
    expect(document.activeElement).toBe(markers[0]);
    await act(async () => markers[1].click());
    expect(host.querySelector('.ds-hotspot-preview')?.textContent).toContain('استعلام قیمت از فروشنده');
    await act(async () => host.querySelector<HTMLButtonElement>('.ds-hotspot-close')!.click());
    expect(host.querySelector('.ds-hotspot-preview')).toBeNull();
    await act(async () => host.querySelector<HTMLButtonElement>('.ds-shop-button')!.click());
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog).toBeTruthy();
    expect(Array.from(dialog.querySelectorAll<HTMLElement>('.ds-product'), card => card.dataset.product))
      .toEqual(['1616', '77', '42', 'magallery-pottery-lamp', '1660']);
    expect(Array.from(dialog.querySelectorAll('.ds-product-relation'), label => label.textContent))
      .toEqual(['گزینهٔ مشابه', 'گزینهٔ مشابه', 'در این طرح', 'گزینهٔ مشابه', 'گزینهٔ مشابه']);
    for (const link of dialog.querySelectorAll<HTMLAnchorElement>('.ds-product')) {
      expect(link.href).toMatch(/^https:\/\/(parshook\.com|www\.digikala\.com|decormair\.com|magallery\.ir)\//);
      expect(link.rel).toContain('noopener');
    }
    await act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
