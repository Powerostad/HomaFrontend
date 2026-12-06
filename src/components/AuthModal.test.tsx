// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { checkUser, loginWithPassword, sendOTP, verifyOTP } from '@/services/authService';
import { AuthModal } from './AuthModal';

vi.mock('@/config/appConfig', async importOriginal => {
  const actual = await importOriginal<typeof import('@/config/appConfig')>();
  return { ...actual, appConfig: { ...actual.appConfig, authMode: 'password' } };
});
vi.mock('@/components/GoogleSignIn', () => ({
  GoogleSignIn: ({ disabled }: { disabled: boolean }) => <button disabled={disabled}>Google</button>,
}));
vi.mock('@/services/authService', async importOriginal => ({
  ...await importOriginal<typeof import('@/services/authService')>(),
  checkUser: vi.fn(),
  loginWithPassword: vi.fn(),
  sendOTP: vi.fn(),
  verifyOTP: vi.fn(),
}));
vi.mock('@/i18n/siteCopy', () => ({
  useSiteTranslation: () => ({ siteText: (key: string) => key, siteValue: (value: unknown) => value, siteDirection: () => 'rtl' }),
}));
vi.mock('react-i18next', async importOriginal => ({
  ...await importOriginal<typeof import('react-i18next')>(),
  useTranslation: () => ({ t: (key: string) => key }),
}));

it('allows SMS and password login in Studio with password mode and requires consent for both', async () => {
  const user = { id: '1', name: 'Test' };
  const tokens = { access: 'a', refresh: 'r' };
  vi.mocked(sendOTP).mockResolvedValue({ success: true, expiresIn: 180 });
  vi.mocked(verifyOTP).mockResolvedValue({ success: true, user, tokens });
  vi.mocked(loginWithPassword).mockResolvedValue({ success: true, user, tokens });
  const onSuccess = vi.fn();
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const render = (open: boolean) => act(() => root.render(<AuthModal editorial isOpen={open} onClose={vi.fn()} onSuccess={onSuccess} />));
  const dialog = () => document.querySelector<HTMLElement>('.studio-auth-dialog')!;
  const checkbox = () => dialog().querySelector<HTMLInputElement>('input[type=checkbox]')!;
  const google = () => [...dialog().querySelectorAll('button')].find(button => button.textContent === 'Google')!;

  const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const previousEnvironment = environment.IS_REACT_ACT_ENVIRONMENT;
  environment.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    await render(true);
    expect(checkbox().checked).toBe(false);
    expect(google().disabled).toBe(true);
    expect([...dialog().querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(['/terms', '/privacy']);

    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    const fill = (selector: string, value: string) => act(() => {
      const input = dialog().querySelector<HTMLInputElement>(selector)!;
      setValue.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await fill('input[type=tel]', '09123456789');
    const submit = () => dialog().querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await act(submit);
    expect(dialog().querySelector('[role=alert]')?.textContent).toContain('تیک پذیرش شرایط');
    expect(sendOTP).not.toHaveBeenCalled();

    await act(() => checkbox().click());
    expect(google().disabled).toBe(false);
    await act(submit);
    expect(sendOTP).toHaveBeenCalledWith('09123456789');
    expect(checkUser).not.toHaveBeenCalled();
    await fill('input[autocomplete=one-time-code]', '۱۲۳۴۵۶');
    await act(submit);
    expect(verifyOTP).toHaveBeenCalledExactlyOnceWith('09123456789', '123456');
    expect(onSuccess).toHaveBeenCalledWith(user, tokens);

    await render(false);
    await render(true);
    expect(checkbox().checked).toBe(false);
    const methods = dialog().querySelectorAll<HTMLButtonElement>('.studio-auth-methods button');
    await act(() => methods[1].click());
    await fill('input[autocomplete=current-password]', 'studio-test-password');
    await act(submit);
    expect(loginWithPassword).not.toHaveBeenCalled();
    await act(() => checkbox().click());
    await act(submit);
    expect(loginWithPassword).toHaveBeenCalledExactlyOnceWith('09123456789', 'studio-test-password');
    expect(onSuccess).toHaveBeenCalledTimes(2);
  } finally {
    await act(() => root.unmount());
    container.remove();
    environment.IS_REACT_ACT_ENVIRONMENT = previousEnvironment;
  }
});

