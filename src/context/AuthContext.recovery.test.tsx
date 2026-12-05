// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import * as auth from '@/services/authService';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, clearAuthData } from '@/utils/apiClient';

vi.mock('@/analytics/events', () => ({ identifyUser: vi.fn(), resetUser: vi.fn(), trackAuthEvent: vi.fn() }));
vi.mock('@/i18n/siteCopy', () => ({ useSiteTranslation: () => ({ siteText: (s: string) => s, siteValue: (v: unknown) => v }) }));
let sessionId: string;
vi.mock('@/utils/apiClient', () => ({
  clearAuthData: vi.fn(), getStoredTokens: vi.fn(), getAuthSessionId: () => sessionId,
  AUTH_LOGOUT_EVENT: 'logout', AUTH_LOGIN_EVENT: 'login',
  isAuthStorageKey: (key: string | null) => key === null || key.startsWith('test-auth-key'),
}));
vi.mock('@/services/authService', () => ({ getStoredAuthState: vi.fn(), isTokenExpired: vi.fn(), refreshToken: vi.fn(),
  getProfile: vi.fn(), logout: vi.fn(), updateProfile: vi.fn(), storeAuthState: vi.fn() }));

const saved = { user: { id: 'tester', name: 'Tester' }, tokens: { access: 'test-access', refresh: 'test-refresh' }, expiresAt: 0 } as unknown as NonNullable<ReturnType<typeof auth.getStoredAuthState>>;
let current: ReturnType<typeof useAuth>;
function Probe() { current = useAuth(); return null; }
beforeEach(() => {
  vi.resetAllMocks();
  sessionId = 'saved';
  vi.mocked(auth.storeAuthState).mockImplementation((user) => { sessionId = user.id; });
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(auth.getStoredAuthState).mockReturnValue(saved);
  vi.mocked(auth.isTokenExpired).mockReturnValue(true);
});
async function check() {
  const root = createRoot(document.createElement('div'));
  try {
    await act(async () => { root.render(<AuthProvider><Probe /></AuthProvider>); });
    return current.user;
  } finally { await act(async () => root.unmount()); }
}
describe('auth initialization recovery', () => {
  it('retains the saved account when refresh returns a transient failure', async () => {
    vi.mocked(auth.refreshToken).mockResolvedValue(null);
    expect(await check()).toEqual(saved.user);
    expect(clearAuthData).not.toHaveBeenCalled();
  });
  it('does not restore an account whose credentials were revoked', async () => {
    vi.mocked(auth.refreshToken).mockImplementation(async () => {
      vi.mocked(auth.getStoredAuthState).mockReturnValue(null); return null;
    });
    expect(await check()).toBeNull();
  });
  it('reconciles scoped invalidation without clearing a later login on an old storage event', async () => {
    vi.mocked(auth.refreshToken).mockResolvedValue(null);
    const root = createRoot(document.createElement('div'));
    try {
      await act(async () => { root.render(<AuthProvider><Probe /></AuthProvider>); });
      expect(current.user).toEqual(saved.user);
      await act(async () => {
        sessionId = 'guest:saved';
        vi.mocked(auth.getStoredAuthState).mockReturnValue(null);
        window.dispatchEvent(new StorageEvent('storage', { key: 'test-auth-key:saved:credentials' }));
      });
      expect(current.user).toBeNull();
      const replacement = { ...saved, user: { id: 'new', name: 'New' } };
      await act(async () => {
        sessionId = 'new';
        vi.mocked(auth.getStoredAuthState).mockReturnValue(replacement);
        window.dispatchEvent(new StorageEvent('storage', { key: 'test-auth-key' }));
        window.dispatchEvent(new StorageEvent('storage', { key: 'test-auth-key:saved:credentials' }));
      });
      expect(current.user).toEqual(replacement.user);
    } finally { await act(async () => root.unmount()); }
  });
  it('retains saved state if refresh unexpectedly throws', async () => {
    vi.mocked(auth.refreshToken).mockRejectedValue(new Error('offline'));
    expect(await check()).toEqual(saved.user);
    expect(clearAuthData).not.toHaveBeenCalled();
  });
});

describe('profile state commits', () => {
  it('ignores a delayed profile from initialization after a replacement login', async () => {
    vi.mocked(auth.isTokenExpired).mockReturnValue(false);
    let complete!: (result: Awaited<ReturnType<typeof auth.getProfile>>) => void;
    vi.mocked(auth.getProfile)
      .mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }))
      .mockResolvedValueOnce({ success: false });
    const root = createRoot(document.createElement('div'));
    const loginEvent = vi.fn();
    window.addEventListener(AUTH_LOGIN_EVENT, loginEvent);
    try {
      await act(async () => { root.render(<AuthProvider><Probe /></AuthProvider>); });
      const replacement = { id: 'new', name: 'New' };
      await act(async () => { await current.login(replacement, { access: 'new-access', refresh: 'new-refresh' }); });
      await act(async () => { complete({ success: true, user: saved.user }); });
      expect(current.user).toEqual(replacement);
      expect(loginEvent).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener(AUTH_LOGIN_EVENT, loginEvent);
      await act(async () => root.unmount());
    }
  });

  it('does not resurrect a logged-out user from delayed login and edit replies', async () => {
    vi.mocked(auth.getStoredAuthState).mockReturnValue(null);
    let profile!: (result: Awaited<ReturnType<typeof auth.getProfile>>) => void;
    let edit!: (result: Awaited<ReturnType<typeof auth.updateProfile>>) => void;
    vi.mocked(auth.getProfile).mockImplementation(() => new Promise(resolve => { profile = resolve; }));
    vi.mocked(auth.updateProfile).mockImplementation(() => new Promise(resolve => { edit = resolve; }));
    vi.mocked(auth.logout).mockImplementation(async () => {
      sessionId = 'logged-out';
      window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
    });
    const root = createRoot(document.createElement('div'));
    try {
      await act(async () => { root.render(<AuthProvider><Probe /></AuthProvider>); });
      await act(async () => { await current.login(saved.user, saved.tokens); });
      let pending!: Promise<void>;
      await act(async () => { pending = current.updateProfile('old edit'); });
      await act(async () => { await current.logout(); });
      await act(async () => {
        profile({ success: true, user: saved.user });
        edit({ success: true, user: { ...saved.user, name: 'Late edit' } });
        await pending;
      });
      expect(current.user).toBeNull();
      expect(current.isLoading).toBe(false);
    } finally {
      await act(async () => root.unmount());
    }
  });
});
