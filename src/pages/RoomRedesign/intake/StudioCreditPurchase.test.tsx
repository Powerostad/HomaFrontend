// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiGet, apiPost } from '@/utils/apiClient';
import { StudioCreditPurchase } from './StudioCreditPurchase';

vi.mock('@/utils/apiClient', () => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock('@/i18n/siteCopy', () => ({
  useSiteTranslation: () => ({
    siteLocale: () => 'en-GB',
    siteDirection: () => 'rtl',
    siteText: (value: string, vars?: Record<string, string>) =>
      value.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars?.[key] ?? ''),
  }),
}));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(apiGet).mockReset();
  vi.mocked(apiPost).mockReset();
});

it('shows the current package and opens the Zibal payment URL', async () => {
  vi.mocked(apiGet).mockResolvedValue({
    success: true, data: { code: 'small', price_irr: 120_000, credits: 2, balance: 1 },
  });
  vi.mocked(apiPost).mockResolvedValue({
    success: true,
    data: {
      payment_url: 'https://gateway.zibal.ir/start/12345',
    },
  });
  const submitted = vi.fn();
  const submit = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    submitted(this.href);
  });
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await act(async () => root.render(<MemoryRouter><StudioCreditPurchase /></MemoryRouter>));
    expect(host.textContent).toContain('12,000 تومان');
    expect(host.textContent).toContain('2 اعتبار طراحی');
    await act(async () => host.querySelector('button')?.click());
    expect(apiPost).toHaveBeenCalledWith('/payments/zibal/checkout/', {
      code: 'small', price_irr: 120_000, credits: 2,
    });
    expect(submitted).toHaveBeenCalledWith('https://gateway.zibal.ir/start/12345');
  } finally {
    await act(async () => root.unmount());
    submit.mockRestore();
  }
});

describe('API-PAYMENT — checkout and receipt recovery', () => {
  let root: Root;
  let host: HTMLDivElement;
  const offer = { code: 'small', price_irr: 120_000, credits: 2, balance: 1 };
  const mount = async (url = '/studio') => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root.render(
      <MemoryRouter initialEntries={[url]}><StudioCreditPurchase /></MemoryRouter>
    ));
  };
  beforeEach(() => { vi.mocked(apiGet).mockResolvedValue({ success: true, data: offer }); });
  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    vi.restoreAllMocks();
  });

  it('sends a single checkout when the user clicks twice while the request is pending', async () => {
    let finish!: (result: Awaited<ReturnType<typeof apiPost>>) => void;
    vi.mocked(apiPost).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    await mount();
    await act(async () => { host.querySelector('button')!.click(); host.querySelector('button')!.click(); });
    expect(apiPost).toHaveBeenCalledTimes(1);
    expect(host.querySelector('button')?.disabled).toBe(true);
    await act(async () => finish({ success: false, statusCode: 503 }));
    expect(host.querySelector('button')?.disabled).toBe(false);
    expect(host.querySelector('[role=alert]')).toBeTruthy();
  });

  it('refreshes a changed offer and requires a new user confirmation', async () => {
    vi.mocked(apiPost).mockResolvedValue({ success: false, statusCode: 409 });
    await mount();
    vi.mocked(apiGet).mockResolvedValue({ success: true, data: { ...offer, price_irr: 200_000, credits: 3 } });
    await act(async () => host.querySelector('button')!.click());
    expect(apiPost).toHaveBeenCalledTimes(1);
    expect(apiGet).toHaveBeenLastCalledWith('/payments/zibal/offer/');
    expect(host.textContent).toContain('20,000 تومان');
    expect(host.querySelector('[role=alert]')?.textContent).toContain('مشخصات بسته تغییر کرده');
    expect(host.querySelector('button')?.disabled).toBe(false);
  });

  it('rejects a gateway address outside the allowed Zibal endpoint', async () => {
    const submit = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.mocked(apiPost).mockResolvedValue({ success: true, data: { payment_url: 'https://untrusted.example/pay' } });
    await mount();
    await act(async () => host.querySelector('button')!.click());
    expect(submit).not.toHaveBeenCalled();
    expect(host.querySelector('[role=alert]')).toBeTruthy();
  });

  it.each(['cancelled', 'pending', 'failed'])('does not claim credits for a %s server receipt', async status => {
    vi.mocked(apiGet).mockImplementation(async endpoint => ({
      success: true, data: endpoint.includes('/status/') ? { status, credits: 0 } : offer,
    }));
    const purchase = '12345678-abcd-abcd-abcd-123456789abc';
    await mount('/studio?creditPurchase=' + purchase);
    expect(apiGet).toHaveBeenCalledWith('/payments/sizpay/status/' + purchase + '/', undefined, expect.any(Object));
    expect(host.querySelector('[role=status]')?.textContent).toContain('پرداخت تأیید نشده');
    expect(host.textContent).not.toContain('اعتبار به حساب اضافه شد');
    expect(apiPost).not.toHaveBeenCalled();
  });

  it('loads Zibal receipts through their own status endpoint', async () => {
    vi.mocked(apiGet).mockImplementation(async endpoint => ({
      success: true, data: endpoint.includes('/status/') ? { status: 'paid', credits: 2, balance: 3 } : offer,
    }));
    const purchase = '12345678-abcd-abcd-abcd-123456789abc';
    await mount('/studio?paymentGateway=zibal&creditPurchase=' + purchase);
    expect(apiGet).toHaveBeenCalledWith('/payments/zibal/status/' + purchase + '/', undefined, expect.any(Object));
    expect(host.querySelector('[role=status]')?.textContent).toContain('2 اعتبار به حساب اضافه شد');
  });

  it.each(['zibal', 'sizpay'])('retries a failed %s receipt lookup with GET and then shows the paid receipt', async gateway => {
    const purchase = '12345678-abcd-abcd-abcd-123456789abc';
    const statusPath = `/payments/${gateway}/status/${purchase}/`;
    let finish!: (response: Awaited<ReturnType<typeof apiGet>>) => void;
    vi.mocked(apiGet)
      .mockResolvedValueOnce({ success: false, statusCode: 503 })
      .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    await mount(`/studio?paymentGateway=${gateway}&creditPurchase=${purchase}`);
    expect(host.querySelector('[role=status]')?.textContent).toContain('وضعیت پرداخت بررسی نشد');
    expect(host.textContent).not.toContain('پرداخت تأیید نشده');
    expect(host.querySelector('a[href*="view=credits"]')).toBeNull();
    expect(host.querySelector('button')?.textContent).toBe('بررسی دوبارهٔ پرداخت');
    await act(async () => host.querySelector('button')!.click());
    expect(host.querySelector('[role=status]')?.textContent).toContain('در حال بررسی وضعیت پرداخت');
    expect(host.querySelector('button')?.disabled).toBe(true);
    await act(async () => host.querySelector('button')!.click());
    expect(vi.mocked(apiGet).mock.calls.map(([path]) => path)).toEqual([statusPath, statusPath]);
    await act(async () => finish({ success: true, data: { status: 'paid', credits: 2, balance: 3 } }));
    expect(host.querySelector('[role=status]')?.textContent).toContain('پرداخت تأیید شد');
    expect(host.textContent).toContain('2 اعتبار به حساب اضافه شد');
    expect(apiPost).not.toHaveBeenCalled();
  });

  it.each(['', 'invalid'])('does not request a receipt or expose checkout for creditPurchase=%s', async purchase => {
    await mount('/studio?paymentGateway=zibal&creditPurchase=' + purchase);
    expect(host.querySelector('[role=status]')?.textContent).toContain('خطا در دریافت اطلاعات');
    expect(host.querySelector('button')).toBeNull();
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/studio');
    expect(apiGet).not.toHaveBeenCalled();
    expect(apiPost).not.toHaveBeenCalled();
  });

  it('lets the user verify a pending Zibal payment without creating a new checkout', async () => {
    vi.mocked(apiGet).mockImplementation(async endpoint => ({
      success: true, data: endpoint.includes('/status/') ? { status: 'pending', credits: 2 } : offer,
    }));
    vi.mocked(apiPost).mockResolvedValue({ success: true, data: { status: 'paid', credits: 2, balance: 3 } });
    const purchase = '12345678-abcd-abcd-abcd-123456789abc';
    await mount('/studio?paymentGateway=zibal&creditPurchase=' + purchase);
    const retry = [...host.querySelectorAll('button')].find(button => button.textContent === 'بررسی دوبارهٔ پرداخت');
    expect(retry).toBeDefined();
    await act(async () => retry?.click());
    expect(apiPost).toHaveBeenCalledExactlyOnceWith('/payments/zibal/status/' + purchase + '/', {});
    expect(host.querySelector('[role=status]')?.textContent).toContain('2 اعتبار به حساب اضافه شد');
    expect(host.textContent).toContain('3 اعتبار');
  });

  it('shows a paid receipt only after the server confirms it', async () => {
    vi.mocked(apiGet).mockImplementation(async endpoint => ({
      success: true,
      data: endpoint.includes('/status/') ? {
        status: 'paid', credits: 2, balance: 3, price_irr: 120_000, reference: '1234567',
        paid_at: '2026-11-29T22:15:00Z',
      } : offer,
    }));
    await mount('/studio?paymentGateway=zibal&creditPurchase=12345678-abcd-abcd-abcd-123456789abc');
    expect(host.querySelector('[role=status]')?.textContent).toContain('2 اعتبار به حساب اضافه شد');
    expect(host.textContent).toContain('3 اعتبار');
    expect(host.textContent).toContain('12,000 تومان');
    expect(host.querySelector('bdi')?.textContent).toBe('1234567');
    expect(host.querySelector('time')?.dateTime).toBe('2026-11-29T22:15:00.000Z');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/studio');
    expect(apiGet).toHaveBeenCalledTimes(1);
    expect(apiPost).not.toHaveBeenCalled();
  });
});
