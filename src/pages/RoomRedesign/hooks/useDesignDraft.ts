import { trackPostDesign } from '@/analytics/postDesign';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadDesignDraft, saveDesignDraft, type DesignDraft, type ProductDraftChange } from '../services/redesignChatService';

const sameChanges = (a: ProductDraftChange[], b: ProductDraftChange[]) =>
  a.length === b.length && a.every((change, index) => {
    const other = b[index];
    return change.element_id === other.element_id && change.action === other.action &&
      change.product_id === other.product_id && (change.variant_id ?? null) === (other.variant_id ?? null);
  });

export function useDesignDraft(sessionId: string | null, baseVersionId: string | null) {
  const entry = useMemo(() => ({
    key: `homa.studio.draft:${sessionId}:${baseVersionId}`,
    data: null as DesignDraft | null,
    text: '',
    changes: [] as ProductDraftChange[],
    conflict: false,
    queue: Promise.resolve(null as number | null),
  }), [sessionId, baseVersionId]);
  const [view, setView] = useState<{ entry: typeof entry; error: boolean; saving: boolean; text: string }>();
  const active = useRef(entry);
  active.current = entry;
  const enabled = !!sessionId && !!baseVersionId;

  const updateCache = useCallback(() => {
    try {
      if (entry.data?.text === entry.text && sameChanges(entry.changes, entry.data?.product_changes || [])) sessionStorage.removeItem(entry.key);
      else sessionStorage.setItem(entry.key, JSON.stringify({
        text: entry.text, product_changes: entry.changes, revision: entry.data?.revision,
      }));
    } catch { /* The server retains acknowledged saves. */ }
  }, [entry]);

  const persist = useCallback((text = entry.text) => {
    if (!sessionId || !baseVersionId) return Promise.resolve(null);
    const changes = entry.changes;
    const save = async () => {
      if (!entry.data || entry.conflict) return null;
      const changeProducts = !sameChanges(changes, entry.data.product_changes || []);
      if (entry.data.text !== text || changeProducts) {
        setView(current => current?.entry === entry ? { ...current, saving: true, error: false } : current);
        try {
          const result = await (changeProducts
            ? saveDesignDraft(sessionId, baseVersionId, entry.data.revision, text, changes)
            : saveDesignDraft(sessionId, baseVersionId, entry.data.revision, text));
          if (!result.success || !result.data) {
            if (result.statusCode === 409) entry.conflict = true;
            if (result.statusCode === 400 && changeProducts && sameChanges(entry.changes, changes)) {
              entry.changes = entry.data.product_changes || [];
              updateCache();
            }
            setView(current => current?.entry === entry ? { ...current, error: true, saving: false } : current);
            return null;
          }
          trackPostDesign('draft_saved', [sessionId, baseVersionId, result.data.revision].join('/'));
          entry.data = result.data;
          if (sameChanges(entry.changes, changes)) entry.changes = result.data.product_changes || [];
        } catch {
          setView(current => current?.entry === entry ? { ...current, error: true, saving: false } : current);
          return null;
        }
      }
      updateCache();
      setView(current => current?.entry === entry ? { ...current, saving: false, error: false } : current);
      return entry.data.revision;
    };
    entry.queue = entry.queue.then(save, save);
    return entry.queue;
  }, [sessionId, baseVersionId, entry, updateCache]);

  const reload = useCallback(async () => {
    if (!sessionId || !baseVersionId) return;
    const queued = entry.queue;
    await queued;
    const result = await loadDesignDraft(sessionId, baseVersionId);
    if (active.current !== entry || queued !== entry.queue) return;
    if (!result.success || !result.data) {
      setView({ entry, text: entry.text, error: true, saving: false });
      return;
    }
    entry.data = result.data;
    entry.text = entry.data.text;
    entry.changes = entry.data.product_changes || [];
    entry.conflict = false;
    try {
      const cached = JSON.parse(sessionStorage.getItem(entry.key) || 'null') as Partial<DesignDraft> | null;
      if (cached && (cached.text !== entry.text || (cached.product_changes && !sameChanges(cached.product_changes, entry.changes)))) {
        entry.text = cached.text ?? entry.text;
        entry.changes = cached.product_changes ?? entry.changes;
        entry.conflict = cached.revision !== entry.data.revision;
      }
    } catch { /* Storage is optional. */ }
    setView({ entry, text: entry.text, error: entry.conflict, saving: false });
    if (!entry.conflict && !sameChanges(entry.changes, entry.data.product_changes || [])) void persist();
  }, [sessionId, baseVersionId, entry, persist]);

  useEffect(() => {
    setView(undefined);
    void reload();
    return () => {
      if (entry.data && !entry.conflict && (entry.text !== entry.data.text ||
        !sameChanges(entry.changes, entry.data.product_changes || []))) void persist();
    };
  }, [entry, persist, reload]);

  const value = view?.entry === entry ? view.text : '';
  useEffect(() => {
    if (!enabled || view?.entry !== entry || !entry.data || entry.conflict || value === entry.data.text) return;
    const timer = window.setTimeout(() => { void persist(); }, 350);
    return () => window.clearTimeout(timer);
  }, [enabled, entry, persist, value, view?.entry]);

  const change = (text: string) => {
    if (!entry.data || entry.conflict) return;
    entry.text = text;
    updateCache();
    setView({ entry, text, error: false, saving: false });
  };

  const updateProducts = (next: (previous: ProductDraftChange[]) => ProductDraftChange[], clearText = false) => {
    if (!entry.data || entry.conflict) return Promise.resolve(null);
    entry.changes = next(entry.changes);
    if (clearText) entry.text = '';
    updateCache();
    setView({ entry, text: entry.text, error: false, saving: true });
    return persist();
  };

  const ready = entry.data != null && view?.entry === entry;
  const discardConflictingEdit = () => {
    try { sessionStorage.removeItem(entry.key); } catch { /* Optional local cache. */ }
    void reload();
  };
  return { enabled, ready, value, change, reload, persist, updateProducts,
    productChanges: ready ? entry.changes : [], productData: ready ? entry.data : null,
    saving: !!(ready && view.saving),
    conflict: ready && entry.conflict, discardConflictingEdit,
    error: view?.entry === entry && view.error };
}
