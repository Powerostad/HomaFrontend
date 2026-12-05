import { siteText } from '@/i18n/siteCopy';
/**
 * API Client برای HOMA Platform
 * مدیریت تمام ارتباطات با Backend
 *
 * Features:
 * - JWT token injection
 * - Automatic token refresh on 401
 * - Request queuing during refresh
 * - Type-safe responses
 */

import { appConfig } from '@/config/appConfig';
import i18n from '@/i18n/config';
import { AUTH_STORAGE_KEYS, type AuthTokens, type StoredAuthState, type User } from '@/types/auth';

// =============================================================================
// Environment Configuration
// =============================================================================

const API_HOST = appConfig.apiBaseUrl;
const API_PREFIX = '/api';
const API_TIMEOUT = appConfig.apiTimeout;
const UPLOAD_TIMEOUT = appConfig.apiImageProcessingTimeout;

// Build full API base URL: host + prefix (e.g., http://localhost:8000/api)
const API_BASE_URL = `${API_HOST.replace(/\/$/, '')}${API_PREFIX}`;

/**
 * تنظیمات API
 */
export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  uploadTimeout: UPLOAD_TIMEOUT,
};

// =============================================================================
// URL Builder Helper
// =============================================================================

/**
 * Build full URL from base URL and endpoint
 * Properly handles leading slashes to avoid new URL() path resolution issues
 *
 * @example
 * buildURL('/users/otp/send/') => 'http://localhost:8000/api/v1/users/otp/send/'
 */
function buildURL(endpoint: string): URL {
  // Remove leading slash from endpoint if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  // Ensure base URL ends with slash
  const cleanBase = apiConfig.baseURL.endsWith('/')
    ? apiConfig.baseURL
    : `${apiConfig.baseURL}/`;

  return new URL(cleanEndpoint, cleanBase);
}

// =============================================================================
// Session ownership and token storage
// =============================================================================

// Only login and explicit logout select an identity. Refresh and profile work
// can publish only to that identity's own keys, even if a different tab logs
// in between a storage read and write (localStorage has no compare-and-set).
export const AUTH_SESSION_KEY = 'homa_auth_session';
const SESSION_PREFIX = `${AUTH_SESSION_KEY}:`;
const LEGACY_SESSION_ID = 'legacy';
const ACCESS_TOKEN_EXPIRY_MS = 30 * 60 * 1000;
declare const authSessionIdBrand: unique symbol;
export type AuthSessionId = string & { readonly [authSessionIdBrand]: true };

type Credentials = { tokens: AuthTokens | null; expiresAt?: number };
type AuthSession = Credentials & { id: string; user?: User };

const credentialsKey = (id: string) => `${SESSION_PREFIX}${id}:credentials`;
const profileKey = (id: string) => `${SESSION_PREFIX}${id}:profile`;

export function isAuthStorageKey(key: string | null): boolean {
  return key === null || key === AUTH_SESSION_KEY || key.startsWith(SESSION_PREFIX);
}

function readJSON<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) as T : null;
}

function readAuthSession(includeUser = false): AuthSession | null {
  try {
    const selected = readJSON<{ id: string }>(AUTH_SESSION_KEY);
    const id = selected?.id ?? LEGACY_SESSION_ID;
    const credentials = readJSON<Credentials>(credentialsKey(id));
    if (selected) {
      return { id, tokens: null, ...credentials, user: includeUser ? readJSON<User>(profileKey(id)) ?? undefined : undefined };
    }

    // Read pre-session storage without writing a shared migration record that
    // could overwrite a concurrent login. Legacy data is retired on login/logout.
    if (credentials?.tokens === null) return { id, tokens: null };
    const access = localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
    const refresh = localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    if (!access || !refresh) return null;
    const saved = includeUser ? readJSON<StoredAuthState>(AUTH_STORAGE_KEYS.AUTH_STATE) : null;
    const legacyUser = saved?.tokens?.refresh === refresh ? saved.user : undefined;
    return {
      id, tokens: { access, refresh }, expiresAt: legacyUser ? saved?.expiresAt : undefined, ...credentials,
      user: includeUser ? readJSON<User>(profileKey(id)) ?? legacyUser : undefined,
    };
  } catch {
    return null;
  }
}

function newSessionId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, '0')).join('');
}

function removeSessionRecords(id: string): void {
  localStorage.removeItem(credentialsKey(id));
  localStorage.removeItem(profileKey(id));
}

function selectSession(previous: AuthSession | null, tokens: AuthTokens | null, user?: User): void {
  const id = newSessionId();
  if (tokens) localStorage.setItem(credentialsKey(id), JSON.stringify({ tokens, expiresAt: Date.now() + ACCESS_TOKEN_EXPIRY_MS }));
  if (user) localStorage.setItem(profileKey(id), JSON.stringify(user));
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ id }));
  if (previous) removeSessionRecords(previous.id);
  localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(AUTH_STORAGE_KEYS.AUTH_STATE);
}

function publishSessionValue(id: string, key: string, value: Credentials | User): void {
  localStorage.setItem(key, JSON.stringify(value));
  const selected = readJSON<{ id: string }>(AUTH_SESSION_KEY);
  // Clean up this write if another tab detached or rejected the session.
  const active = key === profileKey(id) ? readAuthSession() : null;
  if ((selected?.id ?? LEGACY_SESSION_ID) !== id
    || (key === profileKey(id) && (active?.id !== id || !active.tokens))) localStorage.removeItem(key);
}

/** Opaque identity fence for async work; unchanged by same-session rotation. */
export function getAuthSessionId(): AuthSessionId {
  return sessionIdOf(readAuthSession(), readTrackingSession());
}

function readTrackingSession(): string | null {
  try {
    return localStorage.getItem('homa_session_id');
  } catch {
    return null;
  }
}

function sessionIdOf(session: AuthSession | null, trackingSession: string | null): AuthSessionId {
  return (session?.tokens ? session.id : `guest:${session?.id || ''}:${trackingSession || ''}`) as AuthSessionId;
}

export function getStoredTokens(): AuthTokens | null {
  return readAuthSession()?.tokens ?? null;
}

/** Install login credentials. Re-storing the same pair during login is idempotent. */
export function setStoredTokens(tokens: AuthTokens): void {
  installAuthSession(tokens);
}

export function installAuthSession(tokens: AuthTokens, user?: User): void {
  const current = readAuthSession();
  if (current?.tokens?.access === tokens.access && current.tokens.refresh === tokens.refresh) {
    if (user) publishSessionValue(current.id, profileKey(current.id), user);
    return;
  }
  selectSession(current, tokens, user);
}

export function readStoredAuthState(): StoredAuthState | null {
  const session = readAuthSession(true);
  if (!session?.tokens || !session.user) return null;
  return { user: session.user, tokens: session.tokens, expiresAt: session.expiresAt ?? 0 };
}

export function storeSessionUser(user: User, owner: string): void {
  const session = readAuthSession(true);
  if (session?.tokens && session.id === owner && session.user?.id === user.id) {
    publishSessionValue(owner, profileKey(owner), user);
  }
}

export function setAccessToken(access: string): void {
  const session = readAuthSession(true);
  if (session?.tokens) {
    publishSessionValue(session.id, credentialsKey(session.id), { tokens: { ...session.tokens, access }, expiresAt: session.expiresAt });
  }
}

export function getRefreshToken(): string | null {
  return getStoredTokens()?.refresh ?? null;
}

export const AUTH_LOGOUT_EVENT = 'auth:forced-logout';
export const AUTH_LOGIN_EVENT = 'auth:login-success';

export function clearAuthData(dispatchEvent = false): void {
  // Retain a fresh guest generation to invalidate both old account and guest work.
  selectSession(readAuthSession(), null);
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  if (dispatchEvent) window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
}

// =============================================================================
// Token Refresh Logic
// =============================================================================

let refreshFlight: { sessionId: string; promise: Promise<string | null> } | undefined;

function refreshAccessToken(): Promise<string | null> {
  return refreshForSession();
}

async function refreshForSession(owner?: string): Promise<string | null> {
  const session = readAuthSession();
  if (!session?.tokens || (owner !== undefined && owner !== session.id)) return null;
  if (refreshFlight?.sessionId === session.id) return refreshFlight.promise;

  const { id, tokens } = session;
  const refresh = async (signal: AbortSignal) => {
    const current = readAuthSession();
    if (current?.id !== id || !current.tokens) return null;
    // The single-use token may already have rotated while waiting for the transaction.
    if (current.tokens.refresh !== tokens.refresh || current.tokens.access !== tokens.access) {
      return current.tokens.access;
    }
    return performTokenRefresh(id, tokens, signal);
  };
  const promise = withRefreshTransaction(refresh)
    .then((token) => getAuthSessionId() === id ? token : null, () => null)
    .finally(() => {
      if (refreshFlight?.promise === promise) refreshFlight = undefined;
    });
  refreshFlight = { sessionId: id, promise };
  return promise;
}

// All contexts use the same exclusive IndexedDB transaction. A Web Locks path
// would not serialize with contexts that lack that API. Keep the transaction
// alive until refresh settles. If IndexedDB is unavailable, do not rotate.
function withRefreshTransaction(refresh: (signal: AbortSignal) => Promise<string | null>): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    const deadline = performance.now() + apiConfig.timeout;
    const open = indexedDB.open('homa-auth-refresh', 1);
    let abandoned = false;
    let db: IDBDatabase | undefined;
    let transaction: IDBTransaction | undefined;
    const finish = (result: string | null) => {
      clearTimeout(acquisitionTimer);
      db?.close();
      db = undefined;
      resolve(result);
    };
    const abandon = () => {
      if (abandoned) return;
      abandoned = true;
      try { transaction?.abort(); } catch { /* The transaction may have already finished. */ }
      finish(null);
    };
    const acquisitionTimer = setTimeout(abandon, Math.max(0, deadline - performance.now()));
    open.onupgradeneeded = () => open.result.createObjectStore('lock');
    open.onerror = open.onblocked = abandon;
    open.onsuccess = () => {
      if (abandoned || performance.now() >= deadline) {
        // Opening cannot be canceled; close a connection that arrives too late.
        open.result.close();
        abandon();
        return;
      }
      db = open.result;
      try {
        const tx = transaction = db.transaction('lock', 'readwrite');
        const controller = new AbortController();
        let started = false;
        let done = false;
        let result: string | null = null;
        const keepAlive = () => {
          tx.objectStore('lock').get(0).onsuccess = () => {
            if (abandoned || done) return;
            // The first request runs only after the transaction acquires its slot.
            // Check the deadline here too: IndexedDB can run before a due timer.
            if (!started && performance.now() >= deadline) { abandon(); return; }
            // Queue the next request while the transaction is active in this event.
            keepAlive();
            if (!started) {
              started = true;
              clearTimeout(acquisitionTimer);
              void refresh(controller.signal).then(token => { result = token; }, () => {}).finally(() => { done = true; });
            }
          };
        };
        tx.oncomplete = () => finish(result);
        tx.onabort = () => { done = true; controller.abort(); finish(null); };
        keepAlive();
      } catch {
        abandon();
      }
    };
  });
}

async function performTokenRefresh(sessionId: string, previous: AuthTokens, lockSignal: AbortSignal): Promise<string | null> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  lockSignal.addEventListener('abort', abort, { once: true });
  const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);
  const currentTokens = () => {
    if (controller.signal.aborted) return null;
    const current = readAuthSession();
    return current?.id === sessionId ? current.tokens : null;
  };
  try {
    const url = buildURL('/users/refresh/');
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ refresh: previous.refresh }),
      signal: controller.signal,
    });
    const current = currentTokens();
    if (!current) return null;
    if (current.refresh !== previous.refresh || current.access !== previous.access) return current.access;
    if (!response.ok) {
      // Transient failures leave saved credentials available for recovery.
      if ([400, 401].includes(response.status)) {
        publishSessionValue(sessionId, credentialsKey(sessionId), { tokens: null });
        localStorage.removeItem(profileKey(sessionId));
        if (sessionId === LEGACY_SESSION_ID) {
          localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
          localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
          localStorage.removeItem(AUTH_STORAGE_KEYS.AUTH_STATE);
        }
        const rejected = readAuthSession();
        if (rejected?.id === sessionId && !rejected.tokens) {
          window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
        }
      }
      return null;
    }

    const data = await response.json();
    const latest = currentTokens();
    if (!latest) return null;
    if (latest.refresh !== previous.refresh || latest.access !== previous.access) return latest.access;
    if (!data.access) return null;
    const tokens = { access: data.access, refresh: data.refresh || previous.refresh };
    publishSessionValue(sessionId, credentialsKey(sessionId), { tokens, expiresAt: Date.now() + ACCESS_TOKEN_EXPIRY_MS });
    return tokens.access;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    lockSignal.removeEventListener('abort', abort);
  }
}

async function handleUnauthorized(sessionId: string, sentAccess: string | undefined): Promise<string | null> {
  const current = readAuthSession();
  if (!sentAccess || current?.id !== sessionId || !current.tokens) return null;
  if (current.tokens.access !== sentAccess) return current.tokens.access;
  return refreshForSession(sessionId);
}

// =============================================================================
// Header Builder
// =============================================================================

/**
 * Build request headers with optional auth token
 */
function buildHeaders(
  customHeaders: Record<string, string> | undefined,
  access: string | undefined,
  trackingSession: string | null
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': i18n.language || 'fa',
    ...customHeaders,
  };

  if (trackingSession) headers['X-Homa-Session'] = trackingSession;

  // Add Authorization header if token exists and not skipped
  if (access) headers['Authorization'] = `Bearer ${access}`;

  return headers;
}

// =============================================================================
// Error Translation (Browser errors to Persian)
// =============================================================================

/**
 * Translate common browser errors to the current language
 * Uses i18n for localized error messages
 */
function translateErrorMessage(error: Error | string): string {
  const message = typeof error === 'string' ? error : error.message;
  const t = i18n.t.bind(i18n);

  // Map browser error patterns to i18n keys
  const errorMappings: Record<string, string> = {
    'Failed to fetch': 'errors.failedToFetch',
    'Network request failed': 'errors.networkError',
    'NetworkError': 'errors.networkError',
    'Network Error': 'errors.networkError',
    'TypeError: Failed to fetch': 'errors.failedToFetch',
    'Load failed': 'errors.networkError',
    'net::ERR_FAILED': 'errors.networkError',
    'net::ERR_CONNECTION_REFUSED': 'errors.connectionRefused',
    'net::ERR_CONNECTION_RESET': 'errors.networkError',
    'net::ERR_CONNECTION_TIMED_OUT': 'errors.timeout',
    'net::ERR_INTERNET_DISCONNECTED': 'errors.networkError',
    'net::ERR_NAME_NOT_RESOLVED': 'errors.networkError',
    'AbortError': 'errors.timeout',
    'TimeoutError': 'errors.timeout',
    'Request timeout': 'errors.timeout',
    'CORS error': 'errors.corsError',
    'Unauthorized': 'errors.unauthorized',
    'Forbidden': 'errors.forbidden',
    'Not Found': 'errors.notFound',
    'Internal Server Error': 'errors.serverError',
    'Bad Gateway': 'errors.serverError',
    'Service Unavailable': 'errors.serverError',
    'Gateway Timeout': 'errors.timeout',
  };

  // Check for exact matches first
  if (errorMappings[message]) {
    return t(errorMappings[message]);
  }

  // Check for partial matches (case-insensitive)
  const lowerMessage = message.toLowerCase();
  for (const [key, i18nKey] of Object.entries(errorMappings)) {
    if (lowerMessage.includes(key.toLowerCase())) {
      return t(i18nKey);
    }
  }

  // If the message is already in Persian/Arabic (contains RTL characters), return as-is
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(message)) {
    return message;
  }

  // Default fallback for unknown errors
  return t('errors.unknown');
}

// =============================================================================
// Error Classes
// =============================================================================

/**
 * خطاهای API
 */
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'APIError';
  }
}

/**
 * Response Type برای API
 */
export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

// =============================================================================
// Request Options
// =============================================================================

export interface RequestOptions extends Omit<RequestInit, 'headers' | 'signal'> {
  /** Require the initiating identity before sending or retrying the request. */
  authSessionId?: AuthSessionId;
  /**
   * Skip adding Authorization header (for public endpoints)
   */
  skipAuth?: boolean;
  /**
   * Custom headers to merge
   */
  headers?: Record<string, string>;
  /**
   * Skip automatic retry on 401 (prevent infinite loops)
   */
  skipRetryOn401?: boolean;
  /**
   * External AbortSignal for request cancellation
   * If provided, the request will use this signal instead of the internal timeout controller
   */
  signal?: AbortSignal;
}

// =============================================================================
// Keep the original tracking header across retries; obtain a fresh bearer only
// from the original owner. Neither option is forwarded to the browser.
const retryTrackingSession = Symbol('retryTrackingSession');
type ScopedRequestOptions = RequestOptions & { [retryTrackingSession]?: string | null };

function captureRequestSession(skipAuth: boolean, expectedOwner?: AuthSessionId, retryTracking?: string | null) {
  const session = skipAuth ? null : readAuthSession();
  const tracking = readTrackingSession();
  const owner = skipAuth ? undefined : sessionIdOf(session, tracking);
  return {
    owner,
    sentAccess: session?.tokens?.access,
    trackingSession: retryTracking === undefined ? tracking : retryTracking,
    isCurrent: () => (expectedOwner === undefined || expectedOwner === owner)
      && (owner === undefined || getAuthSessionId() === owner),
  };
}

const sessionEndMessage = () => siteText("نشست شما منقضی شده است. لطفا دوباره وارد شوید.");

function sessionEnded(): APIResponse<never> {
  return { success: false, error: sessionEndMessage(), statusCode: 401 };
}

// Core Request Functions
// =============================================================================

/**
 * درخواست GET
 */
export async function apiGet<T>(
  endpoint: string,
  params?: Record<string, unknown>,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, headers: customHeaders, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking, signal: externalSignal, ...fetchOptions } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  try {
    // ساخت URL با query parameters
    const url = buildURL(endpoint);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }


    // Use external signal if provided, otherwise create timeout-based controller
    let controller: AbortController | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let signal: AbortSignal;

    if (externalSignal) {
      signal = externalSignal;
    } else {
      controller = new AbortController();
      timeoutId = setTimeout(() => controller!.abort(), apiConfig.timeout);
      signal = controller.signal;
    }

    const request = {
      method: 'GET',
      headers: buildHeaders(customHeaders, sentAccess, trackingSession),
      signal,
      ...fetchOptions,
    };
    if (!isCurrent()) {
      if (timeoutId) clearTimeout(timeoutId);
      return sessionEnded();
    }
    const response = await fetch(url.toString(), request);

    if (timeoutId) clearTimeout(timeoutId);
    if (!isCurrent()) return sessionEnded();

    // Handle 401 with automatic retry
    if (response.status === 401 && !skipRetryOn401 && owner !== undefined) {
      const newToken = await handleUnauthorized(owner, sentAccess);

      if (newToken && isCurrent()) {
        // Retry the request with new token
        return apiGet<T>(endpoint, params, { ...options, skipRetryOn401: true, authSessionId: owner, [retryTrackingSession]: trackingSession } as ScopedRequestOptions);
      }
      return sessionEnded();
    }

    const data = await response.json();
    if (!isCurrent()) return sessionEnded();

    if (!response.ok) {
      throw new APIError(
        data.error || data.message || siteText("خطا در دریافت اطلاعات"),
        response.status,
        data
      );
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
      statusCode: response.status,
    };
  } catch (error) {
    if (!isCurrent()) return sessionEnded();

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
        statusCode: error.statusCode,
      };
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        success: false,
        error: siteText("زمان درخواست به پایان رسید"),
        statusCode: 408,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته"),
      statusCode: 500,
    };
  }
}

/**
 * درخواست POST
 */
export async function apiPost<T>(
  endpoint: string,
  body?: unknown,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, headers: customHeaders, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking, ...fetchOptions } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  try {
    const url = buildURL(endpoint);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);

    const request = {
      method: 'POST',
      headers: buildHeaders(customHeaders, sentAccess, trackingSession),
      body: JSON.stringify(body),
      signal: controller.signal,
      ...fetchOptions,
    };
    if (!isCurrent()) {
      if (timeoutId) clearTimeout(timeoutId);
      return sessionEnded();
    }
    const response = await fetch(url.toString(), request);

    clearTimeout(timeoutId);
    if (!isCurrent()) return sessionEnded();

    // Handle 401 with automatic retry
    if (response.status === 401 && !skipRetryOn401 && owner !== undefined) {
      const newToken = await handleUnauthorized(owner, sentAccess);

      if (newToken && isCurrent()) {
        // Retry the request with new token
        return apiPost<T>(endpoint, body, { ...options, skipRetryOn401: true, authSessionId: owner, [retryTrackingSession]: trackingSession } as ScopedRequestOptions);
      }
      return sessionEnded();
    }

    const data = await response.json();
    if (!isCurrent()) return sessionEnded();

    if (!response.ok) {
      throw new APIError(
        data.error || data.message || siteText("خطا در ارسال اطلاعات"),
        response.status,
        data
      );
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
      statusCode: response.status,
    };
  } catch (error) {
    if (!isCurrent()) return sessionEnded();

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
        statusCode: error.statusCode,
      };
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        success: false,
        error: siteText("زمان درخواست به پایان رسید"),
        statusCode: 408,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته"),
      statusCode: 500,
    };
  }
}

/**
 * آپلود فایل با FormData
 *
 * @param endpoint - API endpoint path
 * @param file - File to upload
 * @param fieldName - Field name for the file in FormData (default: 'file')
 * @param additionalData - Additional form data fields
 * @param onProgress - Progress callback (0-100)
 * @param options - Request options
 */
export async function apiUpload<T>(
  endpoint: string,
  file: File,
  fieldName: string = 'file',
  additionalData?: Record<string, unknown>,
  onProgress?: (progress: number) => void,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  // Defensive null check - file must be a valid File object
  if (!file || !(file instanceof File)) {
    return {
      success: false,
      error: siteText("فایل انتخاب نشده است"),
      statusCode: 400,
    };
  }

  try {
    const url = buildURL(endpoint);

    const formData = new FormData();
    formData.append(fieldName, file);

    // اضافه کردن data های اضافی
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
        }
      });
    }


    // استفاده از XMLHttpRequest برای tracking progress
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();

      // Progress tracking
      xhr.upload.addEventListener('progress', (e) => {
        if (isCurrent() && e.lengthComputable && onProgress) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });

      // Success/Error handling
      xhr.addEventListener('load', async () => {
        if (!isCurrent()) return resolve(sessionEnded());
        // Handle 401 with retry
        if (xhr.status === 401 && !skipRetryOn401 && owner !== undefined) {
          const newToken = await handleUnauthorized(owner, sentAccess);

          if (newToken && isCurrent()) {
            // Retry the upload with new token
            const retryResult = await apiUpload<T>(endpoint, file, fieldName, additionalData, onProgress, {
              ...options,
              skipRetryOn401: true,
              authSessionId: owner, [retryTrackingSession]: trackingSession,
            } as ScopedRequestOptions);
            resolve(retryResult);
            return;
          } else {
            resolve({
              success: false,
              error: siteText("نشست شما منقضی شده است. لطفا دوباره وارد شوید."),
              statusCode: 401,
            });
            return;
          }
        }

        try {
          const data = JSON.parse(xhr.responseText);

          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({
              success: true,
              data: data.data !== undefined ? data.data : data,
              message: data.message,
              statusCode: xhr.status,
            });
          } else {
            resolve({
              success: false,
              error: data.error || data.message || siteText("خطا در آپلود فایل"),
              statusCode: xhr.status,
            });
          }
        } catch {
          resolve({
            success: false,
            error: siteText("خطا در پردازش پاسخ سرور"),
            statusCode: xhr.status,
          });
        }
      });

      // Error
      xhr.addEventListener('error', () => {
        if (!isCurrent()) return resolve(sessionEnded());
        resolve({
          success: false,
          error: siteText("خطا در اتصال به سرور"),
          statusCode: 0,
        });
      });

      // Timeout
      xhr.addEventListener('timeout', () => {
        if (!isCurrent()) return resolve(sessionEnded());
        resolve({
          success: false,
          error: siteText("زمان آپلود به پایان رسید"),
          statusCode: 408,
        });
      });

      // Start request
      xhr.open('POST', url.toString());
      xhr.timeout = apiConfig.uploadTimeout;

      // Add Authorization header if available and not skipped
      if (sentAccess) {
        xhr.setRequestHeader('Authorization', `Bearer ${sentAccess}`);
      }

      if (trackingSession) xhr.setRequestHeader('X-Homa-Session', trackingSession);

      if (!isCurrent()) return resolve(sessionEnded());
      xhr.send(formData);
    });
  } catch (error) {
    if (!isCurrent()) return sessionEnded();
    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته در آپلود"),
      statusCode: 500,
    };
  }
}

/**
 * درخواست PUT
 */
export async function apiPut<T>(
  endpoint: string,
  body?: unknown,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, headers: customHeaders, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking, ...fetchOptions } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  try {
    const url = buildURL(endpoint);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);

    const request = {
      method: 'PUT',
      headers: buildHeaders(customHeaders, sentAccess, trackingSession),
      body: JSON.stringify(body),
      signal: controller.signal,
      ...fetchOptions,
    };
    if (!isCurrent()) {
      if (timeoutId) clearTimeout(timeoutId);
      return sessionEnded();
    }
    const response = await fetch(url.toString(), request);

    clearTimeout(timeoutId);
    if (!isCurrent()) return sessionEnded();

    // Handle 401 with automatic retry
    if (response.status === 401 && !skipRetryOn401 && owner !== undefined) {
      const newToken = await handleUnauthorized(owner, sentAccess);

      if (newToken && isCurrent()) {
        return apiPut<T>(endpoint, body, { ...options, skipRetryOn401: true, authSessionId: owner, [retryTrackingSession]: trackingSession } as ScopedRequestOptions);
      }
      return sessionEnded();
    }

    const data = await response.json();
    if (!isCurrent()) return sessionEnded();

    if (!response.ok) {
      throw new APIError(
        data.error || data.message || siteText("خطا در به‌روزرسانی"),
        response.status,
        data
      );
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
      statusCode: response.status,
    };
  } catch (error) {
    if (!isCurrent()) return sessionEnded();

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
        statusCode: error.statusCode,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته"),
      statusCode: 500,
    };
  }
}

/**
 * درخواست PATCH
 */
export async function apiPatch<T>(
  endpoint: string,
  body?: unknown,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, headers: customHeaders, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking, ...fetchOptions } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  try {
    const url = buildURL(endpoint);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);

    const request = {
      method: 'PATCH',
      headers: buildHeaders(customHeaders, sentAccess, trackingSession),
      body: JSON.stringify(body),
      signal: controller.signal,
      ...fetchOptions,
    };
    if (!isCurrent()) {
      if (timeoutId) clearTimeout(timeoutId);
      return sessionEnded();
    }
    const response = await fetch(url.toString(), request);

    clearTimeout(timeoutId);
    if (!isCurrent()) return sessionEnded();

    if (response.status === 401 && !skipRetryOn401 && owner !== undefined) {
      const newToken = await handleUnauthorized(owner, sentAccess);
      if (newToken && isCurrent()) {
        return apiPatch<T>(endpoint, body, { ...options, skipRetryOn401: true, authSessionId: owner, [retryTrackingSession]: trackingSession } as ScopedRequestOptions);
      }
      return sessionEnded();
    }

    const data = await response.json();
    if (!isCurrent()) return sessionEnded();

    if (!response.ok) {
      throw new APIError(
        data.error || data.message || siteText("خطا در به‌روزرسانی"),
        response.status,
        data
      );
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
      statusCode: response.status,
    };
  } catch (error) {
    if (!isCurrent()) return sessionEnded();

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
        statusCode: error.statusCode,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته"),
      statusCode: 500,
    };
  }
}

/**
 * درخواست DELETE
 */
export async function apiDelete<T>(
  endpoint: string,
  options?: RequestOptions
): Promise<APIResponse<T>> {
  const { skipAuth = false, headers: customHeaders, skipRetryOn401 = false, authSessionId: expectedOwner, [retryTrackingSession]: retryTracking, ...fetchOptions } = (options || {}) as ScopedRequestOptions;
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(skipAuth, expectedOwner, retryTracking);
  if (!isCurrent()) return sessionEnded();

  try {
    const url = buildURL(endpoint);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), apiConfig.timeout);

    const request = {
      method: 'DELETE',
      headers: buildHeaders(customHeaders, sentAccess, trackingSession),
      signal: controller.signal,
      ...fetchOptions,
    };
    if (!isCurrent()) {
      if (timeoutId) clearTimeout(timeoutId);
      return sessionEnded();
    }
    const response = await fetch(url.toString(), request);

    clearTimeout(timeoutId);
    if (!isCurrent()) return sessionEnded();

    // Handle 401 with automatic retry
    if (response.status === 401 && !skipRetryOn401 && owner !== undefined) {
      const newToken = await handleUnauthorized(owner, sentAccess);

      if (newToken && isCurrent()) {
        return apiDelete<T>(endpoint, { ...options, skipRetryOn401: true, authSessionId: owner, [retryTrackingSession]: trackingSession } as ScopedRequestOptions);
      }
      return sessionEnded();
    }

    const data = await response.json();
    if (!isCurrent()) return sessionEnded();

    if (!response.ok) {
      throw new APIError(
        data.error || data.message || siteText("خطا در حذف"),
        response.status,
        data
      );
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
      statusCode: response.status,
    };
  } catch (error) {
    if (!isCurrent()) return sessionEnded();

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
        statusCode: error.statusCode,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? translateErrorMessage(error) : siteText("خطای ناشناخته"),
      statusCode: 500,
    };
  }
}

// =============================================================================
// Authenticated Image Fetching
// =============================================================================

/**
 * Fetch an image URL and return a blob URL.
 *
 * Images are now served directly from the CDN (public) or via presigned URLs
 * (private), so a plain <img> needs no auth. This helper is only for the cases
 * that genuinely need the bytes in JS — sharing a File and downloading.
 *
 * Auth headers are attached ONLY when the request targets our own API (the
 * deprecated Django image route). For presigned/CDN URLs, sending an
 * Authorization header would break SigV4 signature validation, so no custom
 * headers are sent. Cross-origin fetches require MinIO/CDN CORS to allow the
 * frontend origin (see backend/docs/cdn-config.md).
 *
 * @param imageUrl - A presigned/CDN image URL, or a deprecated API image URL.
 * @returns Object URL (blob:...) that can be used in <img src> or downloaded.
 */
function resolveApiImageUrl(imageUrl: string): URL | null {
  const imageTarget = new URL(imageUrl, document.baseURI);
  const apiTarget = new URL(API_BASE_URL, document.baseURI);
  return imageTarget.origin === apiTarget.origin && imageTarget.pathname.startsWith(`${apiTarget.pathname}/`)
    ? imageTarget : null;
}

export function isApiImageUrl(imageUrl: string): boolean {
  return resolveApiImageUrl(imageUrl) !== null;
}

export async function fetchAuthenticatedImage(imageUrl: string, signal?: AbortSignal): Promise<string> {
  signal?.throwIfAborted();
  // Only our own API needs the JWT; presigned/CDN URLs are self-authenticating.
  const target = resolveApiImageUrl(imageUrl);
  const { owner, sentAccess, trackingSession, isCurrent } = captureRequestSession(!target);
  const checkCurrent = () => {
    signal?.throwIfAborted();
    if (!isCurrent()) throw new APIError(sessionEndMessage(), 401);
  };
  const fetchPrivate = (url: URL, access: string | undefined) => {
    const headers: Record<string, string> = {};
    if (access) headers.Authorization = `Bearer ${access}`;
    if (trackingSession) headers['X-Homa-Session'] = trackingSession;
    checkCurrent();
    // Do not forward the private request (including tracking) to a redirect target.
    return fetch(url.href, { headers, signal, cache: 'no-store', redirect: 'error' });
  };
  let response = await (target ? fetchPrivate(target, sentAccess) : fetch(imageUrl, signal ? { headers: {}, signal } : { headers: {} }));
  checkCurrent();

  if (response.status === 401 && target && owner !== undefined && sentAccess) {
    const refresh = handleUnauthorized(owner, sentAccess);
    // Cancel only this image's wait; the shared refresh may have other callers.
    const access = signal ? await new Promise<string | null>((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, { once: true });
      void refresh.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
      if (signal.aborted) abort();
    }) : await refresh;
    checkCurrent();
    const session = access ? readAuthSession() : null;
    if (session?.id === owner && session.tokens?.access) {
      response = await fetchPrivate(target, session.tokens.access);
      checkCurrent();
    }
  }

  if (!response.ok) {
    throw new APIError(
      siteText("خطا در بارگذاری تصویر: {{v0}}", { v0: response.status }),
      response.status
    );
  }

  const blob = await response.blob();
  checkCurrent();
  return URL.createObjectURL(blob);
}

/**
 * Health check برای بررسی وضعیت API
 */
export async function apiHealthCheck(): Promise<boolean> {
  try {
    const response = await apiGet('/health/', undefined, { skipAuth: true });
    return response.success;
  } catch {
    console.error('[API Health Check Failed]');
    return false;
  }
}

// =============================================================================
// Auth-specific exports for authService
// =============================================================================

export { refreshAccessToken,translateErrorMessage };
