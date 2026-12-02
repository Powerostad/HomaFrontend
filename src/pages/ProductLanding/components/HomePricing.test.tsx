// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { HomePricing } from './HomePricing';

vi.mock('@/i18n/siteCopy', () => ({
  useSiteTranslation: () => ({
    siteLocale: () => 'en-GB',
    siteDirection: () => 'rtl',
    siteText: (value: string, vars?: Record<string, string>) =>
      value.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars?.[key] ?? ''),
  }),
}));

it('routes every pricing card to its own checkout package', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await act(async () => root.render(<HomePricing />));
    for (const plan of ['Starter', 'Pro', 'Max']) {
      const card = host.querySelector('[data-plan="' + plan + '"]')!;
      expect(card.querySelector('a')?.getAttribute('href')).toBe('/studio?view=credits&plan=' + plan.toLowerCase());
      expect(card.textContent).toContain('خرید بستهٔ ' + plan);
    }
  } finally {
    await act(async () => root.unmount());
  }
});
