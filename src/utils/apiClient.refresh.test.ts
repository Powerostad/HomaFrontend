// @vitest-environment jsdom
import { AUTH_STORAGE_KEYS } from '@/types/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockExclusiveTransactions } from './mockRefreshTransactions';
vi.mock('@/config/appConfig', () => ({ appConfig: { apiBaseUrl: 'https://site.example', apiTimeout: 30_000 } }));
vi.mock('@/i18n/siteCopy', () => ({ siteText: (s: string) => s }));
vi.mock('@/i18n/config', () => ({ default: { language: 'en' } }));
let client: typeof import('./apiClient');
const tokens = { access: 'test-access', refresh: 'test-refresh' };
beforeEach(async () => {
  vi.resetModules(); localStorage.clear();
  client = await import('./apiClient'); client.setStoredTokens(tokens);
  vi.stubGlobal('fetch', vi.fn());
  mockExclusiveTransactions();
});

describe('signed media authentication boundary', () => {
  const url = 'https://site.example/api/images/1/';
  const image = () => ({ ...response(200), blob: async () => new Blob() } as Response);
  const rotated = () => response(200, { access: 'rotated-access', refresh: 'rotated-refresh' }) as Response;
  const objectURL = vi.fn(() => 'blob:test');
  beforeEach(() => {
    objectURL.mockClear();
    vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL: objectURL }));
  });

  it.each(['https://site.example/homa/image.png?X-Amz-Signature=test', 'https://cdn.example/api/images/1/'])('leaves presigned fetch options unchanged for %s', async target => {
    localStorage.setItem('homa_session_id', 'tracking');
    vi.mocked(fetch).mockResolvedValueOnce(image()).mockResolvedValueOnce(response(401) as Response);
    expect(await client.fetchAuthenticatedImage(target)).toBe('blob:test');
    await expect(client.fetchAuthenticatedImage(target)).rejects.toMatchObject({ statusCode: 401 });
    expect(vi.mocked(fetch).mock.calls).toEqual([[target, { headers: {} }], [target, { headers: {} }]]);
  });

  it.each([200, 401])('retries private media exactly once with the same-session rotated access (retry status %s)', async status => {
    const owner = client.getAuthSessionId();
    const { signal } = new AbortController();
    localStorage.setItem('homa_session_id', 'tracking');
    const credentials = `${client.AUTH_SESSION_KEY}:${owner}:credentials`;
    localStorage.setItem(credentials, JSON.stringify({ tokens, expiresAt: Date.now() - 1 }));
    vi.mocked(fetch).mockResolvedValueOnce(response(401) as Response).mockResolvedValueOnce(rotated())
      .mockResolvedValueOnce(status === 200 ? image() : response(401) as Response);
    const pending = client.fetchAuthenticatedImage(url, signal);
    if (status === 200) await expect(pending).resolves.toBe('blob:test');
    else await expect(pending).rejects.toMatchObject({ statusCode: 401 });
    const options = { signal, cache: 'no-store', redirect: 'error' };
    expect(fetch).toHaveBeenNthCalledWith(1, url, {
      ...options, headers: { Authorization: 'Bearer test-access', 'X-Homa-Session': 'tracking' },
    });
    expect(fetch).toHaveBeenNthCalledWith(2, 'https://site.example/api/users/refresh/', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ refresh: 'test-refresh' }),
    }));
    expect(fetch).toHaveBeenNthCalledWith(3, url, {
      ...options, headers: { Authorization: 'Bearer rotated-access', 'X-Homa-Session': 'tracking' },
    });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(client.getAuthSessionId()).toBe(owner);
  });

  it('does not refresh or replay a private 401 received after account replacement', async () => {
    let finish!: (value: Response) => void;
    vi.mocked(fetch).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const pending = client.fetchAuthenticatedImage(url);
    client.setStoredTokens(replacement);
    finish(response(401) as Response);
    await expect(pending).rejects.toMatchObject({ statusCode: 401 });
    expect(fetch).toHaveBeenCalledOnce();
    expect(objectURL).not.toHaveBeenCalled();
  });

  it.each(['abort', 'replacement'])('does not replay a private fetch after %s during refresh', async intervening => {
    let finish!: (value: Response) => void;
    vi.mocked(fetch).mockResolvedValueOnce(response(401) as Response)
      .mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const controller = new AbortController();
    const pending = client.fetchAuthenticatedImage(url, controller.signal);
    const rejected = expect(pending).rejects.toMatchObject(intervening === 'abort' ? { name: 'AbortError' } : { statusCode: 401 });
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    const shared = client.refreshAccessToken();
    if (intervening === 'abort') {
      controller.abort();
      await rejected; // Cancels the image without waiting on the shared refresh.
    } else client.setStoredTokens(replacement);
    finish(rotated());
    await rejected;
    expect(await shared).toBe(intervening === 'abort' ? 'rotated-access' : null);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(objectURL).not.toHaveBeenCalled();
  });
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'locks');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const response = (status: number, data = {}) => ({ ok: status === 200, status, json: async () => data });
describe('rotating login recovery', () => {
  it('shares one refresh across concurrent callers', async () => {
    vi.mocked(fetch).mockResolvedValue(response(200, { access: 'next-access', refresh: 'next-refresh' }) as Response);
    expect(await Promise.all([client.refreshAccessToken(), client.refreshAccessToken()])).toEqual(['next-access', 'next-access']);
    expect(fetch).toHaveBeenCalledOnce(); expect(client.getStoredTokens()?.refresh).toBe('next-refresh');
  });
  it('does not clear a newer login when an old token receives a late 401', async () => {
    vi.mocked(fetch).mockImplementation(async () => {
      client.setStoredTokens({ access: 'new-login-access', refresh: 'new-login-refresh' });
      return response(401) as Response;
    });
    expect(await client.refreshAccessToken()).toBeNull();
    expect(client.getStoredTokens()?.refresh).toBe('new-login-refresh');
  });
  it('does not replace a newer login with an old successful refresh', async () => {
    vi.mocked(fetch).mockImplementation(async () => {
      client.setStoredTokens({ access: 'new-login-access', refresh: 'new-login-refresh' });
      return response(200, { access: 'stale-access', refresh: 'stale-refresh' }) as Response;
    });
    expect(await client.refreshAccessToken()).toBeNull();
    expect(client.getStoredTokens()?.refresh).toBe('new-login-refresh');
  });
  it.each([200, 400, 401])('keeps the replacement account when login interleaves with refresh publication (%s)', async status => {
    const { getStoredAuthState, storeAuthState } = await import('../services/authService');
    const oldUser = { id: 'old', name: 'Old' };
    const newUser = { id: 'new', name: 'New' };
    const newTokens = { access: 'new-access', refresh: 'new-refresh' };
    storeAuthState(oldUser, tokens);
    const oldCredentials = `${client.AUTH_SESSION_KEY}:${client.getAuthSessionId()}:credentials`;
    const originalSet = Storage.prototype.setItem;
    let newOwner: string | undefined;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === oldCredentials && newOwner === undefined) {
        // Switch identities after the refresh's last read but before its write.
        storeAuthState(newUser, newTokens);
        newOwner = client.getAuthSessionId();
      }
      originalSet.call(this, key, value);
    });
    const logoutEvent = vi.fn();
    window.addEventListener(client.AUTH_LOGOUT_EVENT, logoutEvent);
    try {
      vi.mocked(fetch).mockResolvedValue(response(status, { access: 'late-access', refresh: 'late-refresh' }) as Response);
      expect(await client.refreshAccessToken()).toBeNull();
      expect(newOwner).toBeDefined();
      expect(client.getAuthSessionId()).toBe(newOwner);
      expect(client.getStoredTokens()).toEqual(newTokens);
      expect(getStoredAuthState()).toMatchObject({ user: newUser, tokens: newTokens });
      expect(localStorage.getItem(oldCredentials)).toBeNull();
      expect(logoutEvent).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(client.AUTH_LOGOUT_EVENT, logoutEvent);
    }
  });
  it('does not reauthenticate after logout interleaves with refresh publication', async () => {
    const oldCredentials = `${client.AUTH_SESSION_KEY}:${client.getAuthSessionId()}:credentials`;
    const originalSet = Storage.prototype.setItem;
    let guestOwner: string | undefined;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === oldCredentials && guestOwner === undefined) {
        client.clearAuthData();
        guestOwner = client.getAuthSessionId();
      }
      originalSet.call(this, key, value);
    });
    vi.mocked(fetch).mockResolvedValue(response(200, { access: 'late-access', refresh: 'late-refresh' }) as Response);
    expect(await client.refreshAccessToken()).toBeNull();
    expect(guestOwner).toMatch(/^guest:/);
    expect(client.getAuthSessionId()).toBe(guestOwner);
    expect(client.getStoredTokens()).toBeNull();
  });
  it.each([429, 500, 503])('preserves the login on transient HTTP %s', async status => {
    vi.mocked(fetch).mockResolvedValue(response(status) as Response);
    expect(await client.refreshAccessToken()).toBeNull(); expect(client.getStoredTokens()).toEqual(tokens);
  });
  it('preserves the login on an offline connection', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('network unavailable'));
    expect(await client.refreshAccessToken()).toBeNull(); expect(client.getStoredTokens()).toEqual(tokens);
  });
  it('still clears genuinely rejected current credentials', async () => {
    vi.mocked(fetch).mockResolvedValue(response(401) as Response);
    expect(await client.refreshAccessToken()).toBeNull(); expect(client.getStoredTokens()).toBeNull();
  });
});

const replacement = { access: 'replacement-access', refresh: 'replacement-refresh' };

describe('request identity', () => {
  it.each(['apiGet', 'apiPost', 'apiPut', 'apiPatch', 'apiDelete'] as const)(
    'does not refresh or replay a delayed %s 401 under a replacement account',
    async (method) => {
      let complete!: (value: Response) => void;
      vi.mocked(fetch).mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
      const pending = client[method]('/private/');
      client.setStoredTokens(replacement);
      complete(response(401) as Response);
      expect(await pending).toMatchObject({ success: false, statusCode: 401 });
      expect(fetch).toHaveBeenCalledOnce();
      expect(client.getStoredTokens()).toEqual(replacement);
    },
  );

  it('does not send an old refresh if the session changed before acquiring the transaction', async () => {
    const pending = client.refreshAccessToken();
    client.setStoredTokens(replacement);
    expect(await pending).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not retry after an account is replaced during an in-flight refresh', async () => {
    let finishRefresh!: (value: Response) => void;
    vi.mocked(fetch)
      .mockResolvedValueOnce(response(401) as Response)
      .mockImplementationOnce(() => new Promise(resolve => { finishRefresh = resolve; }));
    const pending = client.apiPost('/private/write/', { synthetic: true });
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    client.setStoredTokens(replacement);
    finishRefresh(response(200, { access: 'late-access', refresh: 'late-refresh' }) as Response);
    expect(await pending).toMatchObject({ success: false, statusCode: 401 });
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(client.getStoredTokens()).toEqual(replacement);
  });

  it('replays concurrent same-session failures with one rotated token', async () => {
    const owner = client.getAuthSessionId();
    vi.mocked(fetch)
      .mockResolvedValueOnce(response(401) as Response)
      .mockResolvedValueOnce(response(401) as Response)
      .mockResolvedValueOnce(response(200, { access: 'rotated-access', refresh: 'rotated-refresh' }) as Response)
      .mockResolvedValue(response(200, { accepted: true }) as Response);
    expect(await Promise.all([client.apiGet('/private/read/'), client.apiPatch('/private/write/', {})]))
      .toEqual([expect.objectContaining({ success: true }), expect.objectContaining({ success: true })]);
    const calls = vi.mocked(fetch).mock.calls;
    expect(calls.filter(([url]) => String(url).endsWith('/users/refresh/'))).toHaveLength(1);
    expect(calls.slice(-2).map(([, request]) => new Headers(request?.headers).get('Authorization')))
      .toEqual(['Bearer rotated-access', 'Bearer rotated-access']);
    expect(client.getAuthSessionId()).toBe(owner);
  });

  it('ignores a success whose body is decoded after logout', async () => {
    let decode!: (value: { private: boolean }) => void;
    vi.mocked(fetch).mockResolvedValue({
      ...response(200), json: () => new Promise(resolve => { decode = resolve; }),
    } as Response);
    const pending = client.apiGet('/private/');
    await vi.waitFor(() => expect(decode).toBeTypeOf('function'));
    client.clearAuthData();
    decode({ private: true });
    expect(await pending).toMatchObject({ success: false, statusCode: 401 });
  });

  it('does not replay an old upload or report its progress after logout', async () => {
    class MockUpload extends EventTarget {
      upload = new EventTarget();
      status = 401;
      open = vi.fn();
      send = vi.fn();
      setRequestHeader = vi.fn();
    }
    const xhr = new MockUpload();
    const constructor = vi.fn(function () { return xhr; });
    vi.stubGlobal('XMLHttpRequest', constructor);
    const progress = vi.fn();
    const pending = client.apiUpload('/private/upload/', new File(['mock'], 'image.jpg'), 'file', {}, progress);
    expect(xhr.setRequestHeader).toHaveBeenCalledWith('Authorization', 'Bearer test-access');
    client.clearAuthData();
    xhr.upload.dispatchEvent(new ProgressEvent('progress', { lengthComputable: true, loaded: 1, total: 2 }));
    xhr.dispatchEvent(new Event('load'));
    expect(await pending).toMatchObject({ success: false, statusCode: 401 });
    expect(constructor).toHaveBeenCalledOnce();
    expect(fetch).not.toHaveBeenCalled();
    expect(progress).not.toHaveBeenCalled();
  });

  it('never retries a public 401 using the signed-in session', async () => {
    vi.mocked(fetch).mockResolvedValue(response(401) as Response);
    expect(await client.apiGet('/public/', undefined, { skipAuth: true })).toMatchObject({ success: false, statusCode: 401 });
    expect(fetch).toHaveBeenCalledOnce();
    expect(client.getStoredTokens()).toEqual(tokens);
  });
});

it.each([
  { status: 200, locksFirst: true },
  { status: 200, locksFirst: false },
  { status: 401, locksFirst: false },
])('serializes mixed-capability tabs (status $status, Web Locks first: $locksFirst)', async ({ status, locksFirst }) => {
  vi.resetModules();
  const otherTab = await import('./apiClient');
  const user = { id: 'existing', name: 'Existing' };
  const owner = client.getAuthSessionId();
  client.installAuthSession(tokens, user as Parameters<typeof client.installAuthSession>[1]);
  const prefix = `${client.AUTH_SESSION_KEY}:${owner}`;
  let finish!: (value: Response) => void;
  vi.mocked(fetch)
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
    .mockResolvedValue(response(401) as Response);
  const request = vi.fn((_name: string, run: () => unknown) => run());
  const enableWebLocks = () => Object.defineProperty(navigator, 'locks', { configurable: true, value: { request } });
  if (locksFirst) enableWebLocks();
  const first = client.refreshAccessToken();
  await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
  if (locksFirst) Reflect.deleteProperty(navigator, 'locks');
  else enableWebLocks();
  const second = otherTab.refreshAccessToken();
  finish(response(status, { access: 'rotated', refresh: 'rotated-refresh' }) as Response);
  const expected = status === 200 ? 'rotated' : null;
  expect(await Promise.all([first, second])).toEqual([expected, expected]);
  expect(request).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledOnce();
  if (status === 200) {
    expect(client.getAuthSessionId()).toBe(owner);
    expect(client.readStoredAuthState()?.user).toEqual(user);
  } else {
    expect(client.getStoredTokens()).toBeNull();
    expect(localStorage.getItem(`${prefix}:credentials`)).toBe('{"tokens":null}');
    expect(localStorage.getItem(`${prefix}:profile`)).toBeNull();
  }
});

it('retires all raw legacy auth data on definitive rejection', async () => {
  localStorage.clear();
  localStorage.setItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN, tokens.access);
  localStorage.setItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh);
  localStorage.setItem(AUTH_STORAGE_KEYS.AUTH_STATE, JSON.stringify({ tokens, user: { id: 'old' } }));
  vi.mocked(fetch).mockResolvedValue(response(400) as Response);
  expect(await client.refreshAccessToken()).toBeNull();
  for (const key of [AUTH_STORAGE_KEYS.ACCESS_TOKEN, AUTH_STORAGE_KEYS.REFRESH_TOKEN, AUTH_STORAGE_KEYS.AUTH_STATE]) {
    expect(localStorage.getItem(key)).toBeNull();
  }
  expect(client.readStoredAuthState()).toBeNull();
});

it.each(['missing', 'blocked', 'error'])('preserves login and can retry when IndexedDB is %s', async mode => {
  const request = vi.fn((_name: string, run: () => unknown) => run());
  Object.defineProperty(navigator, 'locks', { configurable: true, value: { request } });
  const open = { onblocked: () => {}, onerror: () => {} };
  vi.stubGlobal('indexedDB', mode === 'missing' ? undefined : { open: () => {
    queueMicrotask(() => mode === 'blocked' ? open.onblocked() : open.onerror());
    return open;
  } });
  const owner = client.getAuthSessionId();
  expect(await client.refreshAccessToken()).toBeNull();
  expect(request).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
  expect(client.getStoredTokens()).toEqual(tokens);

  mockExclusiveTransactions();
  vi.mocked(fetch).mockResolvedValueOnce(response(200, { access: 'recovered', refresh: 'recovered-refresh' }) as Response);
  expect(await client.refreshAccessToken()).toBe('recovered');
  expect(client.getAuthSessionId()).toBe(owner);
  expect(fetch).toHaveBeenCalledOnce();
});

it.each(['open', 'queued transaction'])('bounds refresh coordinator acquisition during %s', async phase => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  try {
    const request = { onsuccess: () => {} };
    const get = vi.fn(() => request);
    const tx = { objectStore: () => ({ get }), abort: vi.fn(), onabort: () => {} };
    const db = { transaction: vi.fn(() => tx), close: vi.fn() };
    const open = { result: db, onsuccess: () => {} };
    vi.stubGlobal('indexedDB', { open: () => open });
    const owner = client.getAuthSessionId();
    const pending = client.refreshAccessToken();
    if (phase === 'queued transaction') {
      await vi.advanceTimersByTimeAsync(20_000);
      open.onsuccess();
      expect(get).toHaveBeenCalledOnce();
    }
    await vi.advanceTimersByTimeAsync(phase === 'open' ? 30_000 : 10_000);
    expect(await pending).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(client.getStoredTokens()).toEqual(tokens);

    if (phase === 'open') {
      open.onsuccess();
      expect(db.transaction).not.toHaveBeenCalled();
    } else {
      expect(tx.abort).toHaveBeenCalledOnce();
      request.onsuccess(); // Exercise a stale callback defensively, even after abort.
      tx.onabort();
      expect(get).toHaveBeenCalledOnce();
    }
    expect(db.close).toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    expect(client.getStoredTokens()).toEqual(tokens);

    mockExclusiveTransactions();
    vi.mocked(fetch).mockResolvedValueOnce(response(200, replacement) as Response);
    const recovered = client.refreshAccessToken();
    await vi.advanceTimersByTimeAsync(5);
    expect(await recovered).toBe(replacement.access);
    expect(client.getAuthSessionId()).toBe(owner);
    expect(client.getStoredTokens()).toEqual(replacement);
    expect(fetch).toHaveBeenCalledOnce();
  } finally {
    vi.useRealTimers();
  }
});

it('rejects transaction acquisition after the deadline even before the timer callback runs', async () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  const request = { onsuccess: () => {} };
  const tx = { objectStore: () => ({ get: () => request }), abort: vi.fn() };
  const open = { result: { transaction: () => tx, close: vi.fn() }, onsuccess: () => {} };
  vi.stubGlobal('indexedDB', { open: () => open });
  const pending = client.refreshAccessToken();
  open.onsuccess();
  now.mockReturnValue(30_001);
  request.onsuccess();
  expect(await pending).toBeNull();
  expect(tx.abort).toHaveBeenCalledOnce();
  expect(fetch).not.toHaveBeenCalled();
  expect(client.getStoredTokens()).toEqual(tokens);
});

it.each(['guest', 'signed-in'])('blocks a stale %s basket owner at transport capture', async identity => {
  const { basketService } = await import('../services/basketService');
  localStorage.setItem('homa_session_id', 'guest-basket');
  if (identity === 'guest') client.clearAuthData();
  const owner = client.getAuthSessionId();
  client.setStoredTokens(replacement);
  expect(await basketService.addItem({ product_unique_link: 'synthetic', source_context: 'product_page' }, owner))
    .toMatchObject({ success: false });
  expect(fetch).not.toHaveBeenCalled();
});

it.each(['guest', 'signed-in'])('checks the %s owner again after request construction', async identity => {
  if (identity === 'guest') client.clearAuthData();
  localStorage.setItem('homa_session_id', 'guest-basket');
  const authSessionId = client.getAuthSessionId();
  const body = { toJSON() {
    client.setStoredTokens(replacement);
    localStorage.setItem('homa_session_id', 'replacement-basket');
    return { quantity: 1 };
  } };
  expect(await client.apiPatch('/basket/items/synthetic/', body, { authSessionId }))
    .toMatchObject({ success: false, statusCode: 401 });
  expect(fetch).not.toHaveBeenCalled();
});

it('uses the original basket tracking header and only a same-owner bearer on retry', async () => {
  const { basketService } = await import('../services/basketService');
  localStorage.setItem('homa_session_id', 'original');
  const owner = client.getAuthSessionId();
  vi.mocked(fetch)
    .mockResolvedValueOnce(response(401) as Response)
    .mockImplementationOnce(async () => {
      localStorage.setItem('homa_session_id', 'later');
      return response(200, { access: 'rotated', refresh: 'rotated-refresh' }) as Response;
    })
    .mockResolvedValueOnce(response(200, { item_count: 0 }) as Response);
  expect(await basketService.fetchBasket(owner)).toMatchObject({ success: true });
  const calls = vi.mocked(fetch).mock.calls;
  expect(calls).toHaveLength(3);
  expect([calls[0], calls[2]].map(([, request]) => {
    expect(request).not.toHaveProperty('authSessionId');
    const headers = new Headers(request?.headers);
    return [headers.get('Authorization'), headers.get('X-Homa-Session')];
  })).toEqual([['Bearer test-access', 'original'], ['Bearer rotated', 'original']]);
});

it('sends a current guest basket request with its tracking header and no bearer', async () => {
  const { basketService } = await import('../services/basketService');
  client.clearAuthData();
  localStorage.setItem('homa_session_id', 'guest-basket');
  vi.mocked(fetch).mockResolvedValue(response(200, { item_count: 0 }) as Response);
  expect(await basketService.fetchBasket(client.getAuthSessionId())).toMatchObject({ success: true });
  const headers = new Headers(vi.mocked(fetch).mock.calls[0][1]?.headers);
  expect(headers.get('X-Homa-Session')).toBe('guest-basket');
  expect(headers.has('Authorization')).toBe(false);
});
