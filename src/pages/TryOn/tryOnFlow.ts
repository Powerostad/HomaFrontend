import { useSyncExternalStore } from 'react';
import { trackProcessingCompleted, trackProcessingFailed, trackProcessingStarted } from '@/analytics/events';
import { getResultImageUrl, pollTaskStatus, submitVisualizationTask, type ProcessingResult, type ProcessingStatus } from '@/services/visualizationService';
import type { AuthTokens } from '@/types/auth';
import type { Product } from '@/types/product';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, getAuthSessionId, getStoredTokens, isAuthStorageKey, type AuthSessionId } from '@/utils/apiClient';
import { clearStorage, loadFileFromStorage, loadFromStorage, saveFileToStorage, saveToStorage } from '@/utils/storageUtils';

const FLOW_PREFIX = 'homa_tryon_v2:';
const FILE_SUFFIX = ':file';
const MAX_DRAFT_BYTES = 1024 * 1024;
const DRAFT_TTL_MS = 30 * 60 * 1000;

type Result = NonNullable<ProcessingResult['data']>;
type SavedFlow = {
  size: string | null;
  taskId: string | null;
  result: Pick<Result, 'imageId' | 'imagePath'> | null;
  fileExpiresAt?: number;
};

type Snapshot = Omit<SavedFlow, 'result' | 'fileExpiresAt'> & {
  result: Result | null;
  file: File | null;
  restoring: boolean;
  status: ProcessingStatus;
  progress: number;
  error: string | null;
};

// A flow survives page navigation; only Progress subscribes to network work.
// Session storage is keyed by both identities, never by the last visited product.
function createFlow(key: string, owner: AuthSessionId, productId: string) {
  const saved = loadFromStorage<SavedFlow>(key);
  const fileKey = `${key}${FILE_SUFFIX}`;
  let fileExpiresAt = saved?.fileExpiresAt;
  const canRestoreDraft = () => fileExpiresAt !== undefined && fileExpiresAt > Date.now();
  const listeners = new Set<() => void>();
  let snapshot: Snapshot = {
    size: saved?.size ?? null,
    taskId: saved?.taskId ?? null,
    result: saved?.result ? { ...saved.result, imageUrl: getResultImageUrl(saved.result.imagePath) } : null,
    file: null,
    restoring: !saved?.result && canRestoreDraft(),
    status: saved?.result ? 'completed' : saved?.taskId ? 'processing' : 'idle',
    progress: 0,
    error: null,
  };
  let observers = 0;
  let busy = false;
  let restoreStarted = false;
  let fileRevision = 0;
  let startedAt: number | null = null;
  const isCurrent = () => getAuthSessionId() === owner;
  const isAttached = () => observers > 0 && isCurrent();
  const update = (patch: Partial<Snapshot>, persist = false) => {
    snapshot = { ...snapshot, ...patch };
    if (persist) {
      const { size, taskId, result } = snapshot;
      saveToStorage<SavedFlow>(key, {
        size, taskId, result: result && { imageId: result.imageId, imagePath: result.imagePath }, fileExpiresAt,
      });
    }
    listeners.forEach((listener) => listener());
  };
  const fail = (error?: string) => {
    trackProcessingFailed({ product_id: productId, error_message: error || 'unknown' });
    update({ status: 'error', error: error ?? null });
  };

  const run = async () => {
    if (busy || !isAttached() || snapshot.result || snapshot.status === 'error') return;
    const { file, size } = snapshot;
    let { taskId } = snapshot;
    if (!taskId && !file) return;
    busy = true;
    try {
      if (!taskId && file) {
        update({ status: 'uploading', progress: 0 });
        startedAt = Date.now();
        trackProcessingStarted({ product_id: productId });
        let acceptingProgress = true;
        const submitted = await submitVisualizationTask(productId, file, (progress) => {
          if (acceptingProgress && isAttached()) update({ progress });
        }, size ?? undefined, owner, isAttached).finally(() => { acceptingProgress = false; });
        if (!isCurrent()) return;
        if (submitted.detached) {
          update({ status: 'idle' });
          return;
        }
        if (!submitted.success || !submitted.taskId) return fail(submitted.error);
        taskId = submitted.taskId;
        // Record the acknowledged job even if Progress was left during submission.
        update({ taskId, status: 'processing' }, true);
      }
      if (!taskId || !isAttached()) return;
      const result = await pollTaskStatus(taskId, undefined, undefined, owner, isAttached);
      if (!isCurrent() || result.detached) return;
      if (result.success && result.data) {
        if (startedAt !== null) {
          trackProcessingCompleted({ product_id: productId, task_id: taskId, duration_ms: Date.now() - startedAt });
        }
        // Keep the in-memory original for comparison, not the persisted room photo.
        fileRevision++;
        fileExpiresAt = undefined;
        clearStorage([fileKey]);
        update({ result: result.data, taskId: null, status: 'completed', restoring: false }, true);
      } else {
        if (result.terminalFailure) update({ taskId: null }, true);
        fail(result.error);
      }
    } catch {
      if (isCurrent()) fail();
    } finally {
      busy = false;
      // A new Progress mount may have attached just as the old poll stopped.
      if (isAttached() && (snapshot.status === 'idle' || snapshot.status === 'processing')) void run();
    }
  };

  return {
    key,
    isCurrent,
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (snapshot.restoring && !restoreStarted) {
        restoreStarted = true;
        const revision = fileRevision;
        void loadFileFromStorage(fileKey).then((file) => {
          if (revision !== fileRevision) return;
          update({ file: isCurrent() && canRestoreDraft() ? file : null, restoring: false });
          void run();
        });
      }
      return () => { listeners.delete(listener); };
    },
    attach() {
      observers++;
      void run();
      return () => { observers--; };
    },
    select(file: File, size: string | null) {
      if (!isCurrent() || busy || snapshot.taskId) return false;
      const revision = ++fileRevision;
      clearStorage([fileKey]);
      fileExpiresAt = file.size <= MAX_DRAFT_BYTES ? Date.now() + DRAFT_TTL_MS : undefined;
      update({ file, size, restoring: false, result: null, status: 'idle', progress: 0, error: null }, true);
      if (canRestoreDraft()) {
        void saveFileToStorage(file, fileKey, () => isCurrent() && revision === fileRevision && canRestoreDraft())
          .then(() => rescanDrafts?.());
      }
      return true;
    },
    retry() {
      if (!isAttached() || busy || snapshot.status !== 'error') return;
      update({ status: snapshot.taskId ? 'processing' : 'idle', error: null, progress: 0 });
      void run();
    },
  };
}

export function acceptsTryOnLogin(isCurrent: boolean, tokens: AuthTokens) {
  // Some modal providers install the new session before invoking onSuccess.
  const stored = getStoredTokens();
  return isCurrent || (stored?.access === tokens.access && stored?.refresh === tokens.refresh);
}

export function matchesTryOnProduct(product: Product | null, productId: string): product is Product {
  const identifiers = product as (Product & { uniqueLink?: string; unique_link?: string }) | null;
  return !!identifiers && [identifiers.id, identifiers.uniqueLink, identifiers.unique_link].includes(productId);
}

const flows = new Map<string, ReturnType<typeof createFlow>>();
let cacheOwner: AuthSessionId | undefined;
let rescanDrafts: (() => void) | undefined;

// Installed by AppProviders even when no Try-On route has been visited.
export function startTryOnDraftCleanup() {
  let draftExpiryTimer: ReturnType<typeof setTimeout> | undefined;
  function pruneStoredDrafts() {
    clearTimeout(draftExpiryTimer);
    try {
      const owner = getAuthSessionId();
      const now = Date.now();
      let nextExpiry = Infinity;
      const stale: string[] = []; // Unscoped legacy keys are shared with Studio.
      const ownerPrefix = `${FLOW_PREFIX}${JSON.stringify([owner]).slice(0, -1)},`;
      for (let index = 0; index < sessionStorage.length; index++) {
        const fileKey = sessionStorage.key(index);
        if (!fileKey?.startsWith(FLOW_PREFIX) || !fileKey.endsWith(FILE_SUFFIX)) continue;
        const saved = fileKey.startsWith(ownerPrefix)
          ? loadFromStorage<SavedFlow>(fileKey.slice(0, -FILE_SUFFIX.length)) : null;
        if (!saved?.fileExpiresAt || saved.fileExpiresAt <= now || saved.result) stale.push(fileKey);
        else nextExpiry = Math.min(nextExpiry, saved.fileExpiresAt);
      }
      clearStorage(stale);
      if (Number.isFinite(nextExpiry)) {
        draftExpiryTimer = setTimeout(pruneStoredDrafts, Math.min(nextExpiry - now, DRAFT_TTL_MS));
      }
    } catch {
      // Draft persistence is optional when storage is disabled.
    }
  }
  const onStorage = (event: StorageEvent) => {
    if (isAuthStorageKey(event.key) || event.key === 'homa_session_id') pruneStoredDrafts();
  };
  rescanDrafts = pruneStoredDrafts;
  window.addEventListener(AUTH_LOGIN_EVENT, pruneStoredDrafts);
  window.addEventListener(AUTH_LOGOUT_EVENT, pruneStoredDrafts);
  window.addEventListener('storage', onStorage);
  pruneStoredDrafts();
  return () => {
    window.removeEventListener(AUTH_LOGIN_EVENT, pruneStoredDrafts);
    window.removeEventListener(AUTH_LOGOUT_EVENT, pruneStoredDrafts);
    window.removeEventListener('storage', onStorage);
    clearTimeout(draftExpiryTimer);
    rescanDrafts = undefined;
  };
}

export function useTryOnFlow(productId: string) {
  const owner = getAuthSessionId();
  if (owner !== cacheOwner) {
    flows.clear();
    cacheOwner = owner;
  }
  const key = `${FLOW_PREFIX}${JSON.stringify([owner, productId])}`;
  let flow = flows.get(key);
  if (!flow) {
    flow = createFlow(key, owner, productId);
    flows.set(key, flow);
  }
  return { flow, state: useSyncExternalStore(flow.subscribe, flow.getSnapshot) };
}

export function tryOnResultUrl(productId: string, result: Result) {
  const query = new URLSearchParams({ resultId: String(result.imageId), path: result.imagePath });
  return `/try-on/${encodeURIComponent(productId)}/result?${query}`;
}

export function resolveTryOnResult(query: URLSearchParams, stored: Result | null) {
  const rawId = query.get('resultId');
  let path = query.get('path');
  // URLSearchParams decodes once; also accept historical double-encoded paths.
  if (path && !path.includes('/') && /%2f/i.test(path)) {
    try { path = decodeURIComponent(path); } catch { /* retain the literal path */ }
  }
  if (!path) return rawId === null || rawId === String(stored?.imageId) ? stored : null;
  if (path.split('/').some((part) => part === '.' || part === '..')) return null;
  const id = rawId && /^\d+$/.test(rawId) ? Number(rawId) : null;
  const imageId = id !== null && Number.isSafeInteger(id) && id > 0 ? id : null;
  if (stored?.imagePath === path && (rawId === null || stored.imageId === imageId)) return stored;
  return { imageId, imagePath: path, imageUrl: getResultImageUrl(path) };
}
