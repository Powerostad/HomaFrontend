// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { expect, it } from 'vitest';

import { createPublicI18n } from '@/seo/i18n';
import { PartnershipFields, partnershipPayload } from './PartnershipFields';

it('associates labels with native controls and preserves the partnership payload', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(
      <I18nextProvider i18n={createPublicI18n()}><form><PartnershipFields /></form></I18nextProvider>,
    ));
    const form = host.querySelector('form')!;
    const labels = [...form.querySelectorAll('label')];
    expect(labels).toHaveLength(7);
    expect(labels.every((label) => label.control && form.contains(label.control))).toBe(true);
    expect(form.checkValidity()).toBe(false);
    const phone = form.querySelector<HTMLInputElement>('[name="phone"]')!;
    expect(phone.dir).toBe('ltr');
    for (const [name, value] of Object.entries({ name: 'Example', shopName: 'Sample shop', phone: '09120000000', productType: 'rug' })) {
      form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)!.value = value;
    }
    expect(form.checkValidity()).toBe(true);
    expect(partnershipPayload(form)).toEqual({
      name: 'Example', shop_name: 'Sample shop', phone: '09120000000',
      product_type: 'rug', instagram_id: '', website: '', description: '',
    });
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
