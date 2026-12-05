// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { checkUser, sendOTP, verifyOTP } from '@/services/authService';
import { appConfig } from '@/config/appConfig';
import { AuthModal } from './AuthModal';

vi.mock('@/components/GoogleSignIn', () => ({ GoogleSignIn: () => null }));
vi.mock('@/config/appConfig', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/config/appConfig')>();
  return { ...actual, appConfig: { ...actual.appConfig, authMode: 'password' } };
});
vi.mock('@/services/authService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/authService')>();
  return { ...actual, checkUser: vi.fn(), sendOTP: vi.fn(), verifyOTP: vi.fn() };
});
vi.mock('react-i18next', async (importOriginal) => ({
  ...await importOriginal<typeof import('react-i18next')>(),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', t: (key: string) => key },
  }),
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.resetAllMocks();
  appConfig.authMode = 'password';
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
});

function render() {
  flushSync(() => root.render(<AuthModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />));
}

function field(text: string) {
  const label = Array.from(container.querySelectorAll('label')).find(el => el.textContent === text);
  expect(label?.control).toBeInstanceOf(HTMLInputElement);
  return label!.control as HTMLInputElement;
}

function change(input: HTMLInputElement, value: string) {
  flushSync(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function submit() {
  flushSync(() => container.querySelector('form')!.requestSubmit());
}

function expectFieldError(input: HTMLInputElement, message: string) {
  expect(input.getAttribute('aria-invalid')).toBe('true');
  const alert = container.querySelector('[role="alert"]');
  expect(alert?.textContent).toBe(message);
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(alert?.id);
}

describe('AuthModal fields', () => {
  it('keeps phone entry native and distinguishes field validation from a request failure', async () => {
    vi.mocked(checkUser).mockResolvedValue({ success: false, error: 'Request failed' });
    render();
    const phone = field('auth.phoneNumber');
    expect(phone.type).toBe('tel');
    expect(phone.autocomplete).toBe('tel');
    expect(phone.dir).toBe('ltr');
    expect(phone.required).toBe(true);
    submit();
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(checkUser).not.toHaveBeenCalled();

    change(phone, '123');
    submit();
    expectFieldError(phone, 'auth.validation.phoneInvalid');
    expect(checkUser).not.toHaveBeenCalled();

    change(phone, '۰۹۱۲۳۴۵۶۷۸۹');
    expect(phone.hasAttribute('aria-invalid')).toBe(false);
    expect(phone.hasAttribute('aria-describedby')).toBe(false);
    submit();
    await vi.waitFor(() => expect(container.querySelector('[role="alert"]')?.textContent).toBe('Request failed'));
    expect(checkUser).toHaveBeenCalledExactlyOnceWith('09123456789');
    expect(phone.value).toBe('۰۹۱۲۳۴۵۶۷۸۹');
    expect(phone.hasAttribute('aria-invalid')).toBe(false);
  });

  it('labels registration controls, isolates a mismatch, and keeps the visibility button out of submit', async () => {
    vi.mocked(checkUser).mockResolvedValue({ success: true, exists: false });
    render();
    change(field('auth.phoneNumber'), '09123456789');
    submit();
    await vi.waitFor(() => expect(field('auth.name').autocomplete).toBe('name'));
    change(field('auth.name'), 'Synthetic Name');

    const password = field('auth.password');
    const confirm = field('auth.confirmPassword');
    expect(password.id).not.toBe(confirm.id);
    expect(password.autocomplete).toBe('new-password');
    change(password, 'example1');
    change(confirm, 'example2');
    const toggle = Array.from(container.querySelectorAll('button')).find(el => el.getAttribute('aria-controls') === confirm.id)!;
    expect(toggle.type).toBe('button');
    expect(toggle.getAttribute('aria-label')).toBe('auth.confirmPassword: Toggle password visibility');
    flushSync(() => toggle.click());
    expect(confirm.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[role="alert"]')).toBeNull();

    submit();
    expectFieldError(confirm, 'auth.validation.passwordMismatch');
    expect(password.hasAttribute('aria-invalid')).toBe(false);
    expect(confirm.value).toBe('example2');
    change(confirm, 'example1');
    expect(confirm.hasAttribute('aria-describedby')).toBe(false);
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });

  it('keeps the OTP autofill and automatic verification and links the attempts hint', async () => {
    appConfig.authMode = 'otp';
    vi.mocked(sendOTP).mockResolvedValue({ success: true, expiresIn: 60 });
    vi.mocked(verifyOTP).mockResolvedValue({ success: false, remainingAttempts: 2 });
    render();
    change(field('auth.phoneNumber'), '09123456789');
    submit();
    await vi.waitFor(() => expect(field('auth.otp').autocomplete).toBe('one-time-code'));
    const otp = field('auth.otp');
    expect(otp.inputMode).toBe('numeric');
    expect(otp.dir).toBe('ltr');
    change(otp, '۱');
    submit();
    expectFieldError(otp, 'auth.validation.otpInvalid');
    expect(verifyOTP).not.toHaveBeenCalled();

    change(otp, '۱۲۳۴۵۶');
    await vi.waitFor(() => expect(verifyOTP).toHaveBeenCalledExactlyOnceWith('09123456789', '123456'));
    const hintId = `${otp.id}-description`;
    await vi.waitFor(() => {
      expect(otp.getAttribute('aria-describedby')).toBe(hintId);
      expect(document.getElementById(hintId)?.textContent).toBe('2 common.retry');
    });
    change(otp, '۱');
    submit();
    expectFieldError(otp, 'auth.validation.otpInvalid');
    expect(otp.getAttribute('aria-describedby')?.split(' ')).toContain(hintId);
    expect(verifyOTP).toHaveBeenCalledOnce();
  });
});
