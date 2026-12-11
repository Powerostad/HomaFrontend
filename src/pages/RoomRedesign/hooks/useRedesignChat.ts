import { trackPostDesign } from '@/analytics/postDesign';
import { siteText } from '@/i18n/siteCopy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createChatSession, loadChatSession, loadChatSessionStatus, requestRender, streamChatTurn, type DesignOperation, type DesignVersion, type ExecutionPlan, type SessionPayload, type ServicePackage, type StreamTurnParams } from '../services/redesignChatService';
import { chipGroupsFromQuestions, rebuildSessionView } from '../services/transformers';
import type { ChatMessage, ChipGroup } from '../types';
import type { AnalysisPreview } from '../services/discoveryReview';

const RECONCILE_MAX_ATTEMPTS = 120;
const RECONCILE_MAX_MS = 600_000;
const RECONCILE_INTERVAL_MS = 5000;
const GENERIC_PROCESSING_ERROR = 'پردازش ناموفق بود. دوباره تلاش کن.';

function localizedFailure(value: unknown): string {
  return typeof value === 'string' && /[؀-ۿ]/.test(value)
    ? value
    : GENERIC_PROCESSING_ERROR;
}

export interface SendTurnArgs {
  imageOutputMode?: 'export' | 'api';
  text: string;
  images?: string[];
  prefsUpdate?: unknown;
  action?: StreamTurnParams['action'];
  itemId?: string;
  productId?: number;
  variantId?: number | null;
  placementId?: string | null;
  reviewKind?: StreamTurnParams['reviewKind'];
  draftRevision?: number;
  revisionApproval?: string;
  initialRecoveryId?: number;
  baseVersionId?: string;
}
export function useRedesignChat(path?: string, servicePurchaseId?: string) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chipGroups, setChipGroups] = useState<ChipGroup[]>([]);
  const [versions, setVersions] = useState<DesignVersion[]>([]);
  const [usesPublishedVersions, setUsesPublishedVersions] = useState(false);
  const [servicePackage, setServicePackage] = useState<ServicePackage>();
  const [currentExecution, setCurrentExecution] = useState<ExecutionPlan | null>(null);
  const [projectRoom, setProjectRoom] = useState<string | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<AnalysisPreview | null>(null);
  const [currentBaseVersionId, setCurrentBaseVersionId] = useState('original');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [viewedId, setViewedId] = useState('original');
  const [readyId, setReadyId] = useState<string | null>(null);
  const [status, setStatus] = useState('idle');
  const [stage, setStage] = useState<string | null>(null);
  const [stageKey, setStageKey] = useState<string | null>(null);
  const [conceptPreview, setConceptPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [turnAccepted, setTurnAccepted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [hydrating, setHydrating] = useState(!!path);
  const sidRef = useRef<string | null>(null);
  const viewedRef = useRef('original');
  const following = useRef(true);
  const locked = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const intent = useRef<StreamTurnParams | null>(null);
  const pendingArgs = useRef<SendTurnArgs | null>(null);
  const completed = useRef(false);
  const operation = useRef<DesignOperation | null>(null);
  const versionsRef = useRef<DesignVersion[]>([]);
  const publishedRef = useRef(false);
  const renderOperationId = useRef<string | null>(null);
  const generation = useRef(0);
  const recovery = useRef<{ signal: AbortSignal; promise: Promise<void> } | null>(null);

  const apply = useCallback((data: SessionPayload) => {
    const rebuilt = rebuildSessionView(data);
    const failedIntent = intent.current && data.operations?.some(op =>
      op.idempotency_key === intent.current?.idempotencyKey && op.status === 'failed' && op.kind === 'text_turn')
      ? intent.current : null;
    setMessages(failedIntent ? [...rebuilt.messages, { id: failedIntent.idempotencyKey, role: 'user',
      text: failedIntent.text, imageUrl: failedIntent.images?.[0] }] : rebuilt.messages);
    setChipGroups(rebuilt.chipGroups);
    setCurrentExecution(data.current_execution || null);
    setServicePackage(data.service_package);
    setProjectRoom(data.room_type ?? data.prefs?.room_type ?? null);
    setAnalysisPreview(data.analysis_preview || null);
    setConceptPreview(data.concept_preview?.url || null);
    setCurrentBaseVersionId(data.current_base_version_id || 'original');
    const opening = intent.current;
    const acceptedUpload = opening?.sessionId === data.session_id && data.operations?.some(op =>
      op.upload_accepted && op.idempotency_key === opening.idempotencyKey) ? opening.images?.[0] : null;
    const historicalUpload = rebuilt.messages.find(message => message.role === 'user' && message.imageUrl)?.imageUrl;
    setOriginalImage(data.original_image || historicalUpload || acceptedUpload || null);
    const published = data.published_versions;
    publishedRef.current = !!published?.length;
    const next: DesignVersion[] = published?.length ? published : data.versions?.length ? data.versions : rebuilt.versions.slice(1).map(v => ({ version_id: v.id, base_version_id: 'original', image_url: v.imageUrl, explanation: '', execution: null, legacy_incomplete: true }));
    setUsesPublishedVersions(!!published?.length);
    const latest = next[next.length - 1];
    if ((versionsRef.current.length || viewedRef.current === 'original') && next.length > versionsRef.current.length && !following.current &&
      latest?.image_url && !latest.image_pending && (!latest.image_status || latest.image_status === 'ready')) setReadyId(latest.version_id);
    versionsRef.current = next;
    setVersions(next);
    if (following.current && next.length) {
      viewedRef.current = data.current_execution && !published?.length ? 'current' : next[next.length - 1].version_id;
      setViewedId(viewedRef.current);
      if (published?.length) {
        following.current = false;
        try { sessionStorage.setItem(`redesign-view:${data.session_id}`, viewedRef.current); } catch { /* Optional. */ }
      }
    }
  }, []);

  const reconcile = useCallback((
    sid: string,
    signal: AbortSignal,
    key?: string,
  ): Promise<void> => {
    // Push, disconnect and command completion share one bounded recovery loop.
    // A late snapshot must never overwrite a newer command or another session.
    if (recovery.current?.signal === signal) return recovery.current.promise;
    const recoveryGeneration = generation.current;
    const current = () => !signal.aborted && sidRef.current === sid && generation.current === recoveryGeneration;
    const pause = () => new Promise<void>(resolve => {
      const done = () => { clearTimeout(timer); signal.removeEventListener('abort', done); resolve(); };
      const timer = setTimeout(done, RECONCILE_INTERVAL_MS);
      signal.addEventListener('abort', done, { once: true });
      if (signal.aborted) done();
    });
    const run = async () => {
      const deadline = Date.now() + RECONCILE_MAX_MS;
      const observedJobs = new Set<string>();
      let previousStamp: string | null = null;
      for (let i = 0; i < RECONCILE_MAX_ATTEMPTS && Date.now() < deadline && current(); i++) {
        const loaded = await loadChatSessionStatus(sid);
        if (!current()) return;
        if (!loaded.success) {
          if ([401, 403, 404].includes(loaded.statusCode || 0)) {
            setError(loaded.error || siteText("این گفتگو در دسترس نیست.")); break;
          }
          // A dropped connection is not evidence of a failed image operation.
          await pause(); continue;
        }
        const data = loaded.data as Pick<SessionPayload, 'operations' | 'status'>;
        const stamp = JSON.stringify(data.operations || []);
        if (stamp !== previousStamp) {
          const snapshot = await loadChatSession(sid, viewedRef.current);
          if (!current()) return;
          if (!snapshot.success) { await pause(); continue; }
          apply(snapshot.data as SessionPayload);
          previousStamp = stamp;
        }
        const ops = data.operations || [];
        const tracked = key ? ops.find(o => o.idempotency_key === key || o.operation_id === key) : undefined;
        const active = ops.find(o => o.status === 'running');
        const child = ops.find(o => o.operation_id === tracked?.render_operation_id);
        for (const op of ops) {
          if (op.kind !== 'render' || op.draft_revision == null) continue;
          if (op.status === 'running' || op.operation_id === tracked?.render_operation_id || op.operation_id === key) {
            observedJobs.add(op.operation_id);
          }
          if (!observedJobs.has(op.operation_id)) continue;
          trackPostDesign('job_started', op.operation_id);
          if (op.status === 'succeeded' || op.status === 'failed') {
            trackPostDesign(op.status === 'succeeded' ? 'job_succeeded' : 'job_failed', op.operation_id);
            if (op.status === 'succeeded' && op.result_version_id && op.base_version_id && op.base_version_id !== 'original') {
              trackPostDesign('revision_published', op.operation_id);
            }
          }
        }
        if (tracked?.upload_accepted || tracked?.status === 'succeeded') setTurnAccepted(true);
        const failed = child?.status === 'failed' ? child : tracked?.status === 'failed' ? tracked : !key ? ops[0]?.status === 'failed' ? ops[0] : undefined : undefined;
        if (failed) { operation.current = failed; setError(localizedFailure(failed.error)); break; }
        if (active?.recovery_review_required) {
          operation.current = active;
          setError(siteText('نتیجهٔ درخواست نیاز به بررسی دارد. آخرین طرح ذخیره‌شده همچنان در دسترس است.'));
          break;
        }
        if (!active) {
          if (tracked?.render_operation_id && !child) { await pause(); continue; }
          if (key && !tracked) {
            if (i < 2) { await pause(); continue; }
            setError(siteText("وضعیت درخواست مشخص نیست؛ دوباره بررسی کن.")); break;
          }
          operation.current = null; completed.current = true;
          setStatus('idle'); setError(null); setStage(null); locked.current = false;
          return;
        }
        operation.current = active;
        setStatus(active.kind === 'render' ? 'rendering' : 'streaming');
        if (active.kind === 'render') setStageKey('render');
        setError(null);
        await pause();
      }
      if (current()) {
        setError(previous => previous || siteText("وضعیت درخواست مشخص نیست؛ دوباره بررسی کن."));
        setStatus('error'); locked.current = false;
      }
    };
    const promise = run().finally(() => { if (recovery.current?.promise === promise) recovery.current = null; });
    recovery.current = { signal, promise };
    return promise;
  }, [apply]);

  useEffect(() => {
    if (path && sidRef.current === path && controller.current && !controller.current.signal.aborted) return;
    generation.current += 1;
    controller.current?.abort();
    sidRef.current = path || null; setSessionId(path || null);
    setMessages([]); setVersions([]); versionsRef.current = []; setChipGroups([]);
    setCurrentExecution(null);
    setServicePackage(undefined);
    setUsesPublishedVersions(false);
    publishedRef.current = false;
    setTurnAccepted(false);
    setProjectRoom(null);
    setAnalysisPreview(null);
    setOriginalImage(null); setError(null); setUnavailable(false); setStatus('idle'); setStageKey(null); locked.current = false;
    viewedRef.current = 'original'; following.current = true; setViewedId('original');
    operation.current = null; intent.current = null; renderOperationId.current = null; setReadyId(null);
    if (!path) { setHydrating(false); return; }
    const ac = new AbortController(); controller.current = ac; setHydrating(true);
    void (async () => {
      const loaded = await loadChatSession(path);
      if (ac.signal.aborted) return;
      setHydrating(false);
      if (!loaded.success) { setUnavailable(loaded.statusCode === 403 || loaded.statusCode === 404); setStatus('error'); setError(loaded.error || siteText("این گفتگو در دسترس نیست.")); return; }
      try {
        const saved = sessionStorage.getItem(`redesign-view:${path}`);
        const snapshot = loaded.data as SessionPayload;
        const history = snapshot.published_versions?.length ? snapshot.published_versions : snapshot.versions;
        if (saved && (snapshot.published_versions?.length ? history?.some(v => v.version_id === saved)
          || (saved === 'current' && !snapshot.operations?.some(op => op.status === 'running' || op.status === 'failed'))
          : !snapshot.current_execution && (saved === 'current' || saved === 'original' || history?.some(v => v.version_id === saved)))) {
          viewedRef.current = saved;
          setViewedId(saved);
          following.current = !snapshot.published_versions?.length && saved === history?.slice(-1)[0]?.version_id;
        }
      } catch { /* optional view memory */ }
      apply(loaded.data as SessionPayload);
      locked.current = true;
      await reconcile(path, ac.signal);
    })();
  }, [path, apply, reconcile]);
  useEffect(() => () => {
    generation.current += 1;
    controller.current?.abort();
  }, []);

  const selectVersion = useCallback((id: string) => {
    if (id === 'current' && usesPublishedVersions) {
      id = versionsRef.current[versionsRef.current.length - 1]?.version_id || id;
    }
    viewedRef.current = id; setViewedId(id);
    if (id === 'current' || id === versionsRef.current[versionsRef.current.length - 1]?.version_id) setReadyId(null);
    try { sessionStorage.setItem(`redesign-view:${sidRef.current}`, id); } catch { /* optional view memory */ }
    following.current = id === 'current' || !usesPublishedVersions && id === versionsRef.current[versionsRef.current.length - 1]?.version_id;
    const sid = sidRef.current;
    if (sid) void loadChatSession(sid, id).then(load => {
      if (load.success && sidRef.current === sid && viewedRef.current === id) {
        const data = load.data as SessionPayload;
        const history = data.published_versions?.length ? data.published_versions : data.versions;
        if (history) { setVersions(history); versionsRef.current = history; }
      }
    });
  }, [usesPublishedVersions]);

  const execute = useCallback(async (params: StreamTurnParams): Promise<boolean> => {
    const ac = new AbortController();
    controller.current?.abort();
    controller.current = ac;
    const commandGeneration = ++generation.current;
    const isCurrent = () => generation.current === commandGeneration
      && sidRef.current === params.sessionId
      && !ac.signal.aborted;
    completed.current = false;
    locked.current = true; setError(null); setStage(null); setStageKey(null); setStatus('streaming');
    setAnalysisPreview(null);
    const messageId = crypto.randomUUID();
    setChipGroups([]);
    const transport = await streamChatTurn(params, {
      onSession: () => {
        if (!isCurrent()) return;
        setTurnAccepted(true);
        if (params.baseVersionId === 'original' && params.images?.[0]) setOriginalImage(params.images[0]);
      },
      onSay: delta => {
        if (!isCurrent()) return;
        setMessages(old => old.some(m => m.id === messageId)
          ? old.map(m => m.id === messageId ? { ...m, text: m.text + delta } : m)
          : [...old, { id: messageId, role: 'assistant', text: delta }]);
      },
      onStage: event => { if (isCurrent()) { setStage(event.label_fa); setStageKey(event.key || null); } },
      onConcept: event => { if (isCurrent()) setConceptPreview(event.url); },
      onAnalysis: event => { if (isCurrent()) setAnalysisPreview(event); },
      onQuestions: event => { if (isCurrent()) setChipGroups(chipGroupsFromQuestions(event)); },
      onResult: event => {
        if (!isCurrent()) return;
        if (event.execution) setCurrentExecution(event.execution);
        if (event.design_version_id && params.draftRevision == null && !publishedRef.current) {
          following.current = true;
          viewedRef.current = 'current'; setViewedId('current');
        }
        if (!event.design_version_id && (params.action === 'retry_search' || params.action === 'review_product' || params.action === 'select_product')) {
          following.current = false; viewedRef.current = 'current'; setViewedId('current');
          try { sessionStorage.setItem(`redesign-view:${params.sessionId}`, 'current'); } catch { /* optional view memory */ }
        }
      },
      onRenderPending: event => {
        if (!isCurrent()) return;
        renderOperationId.current = event.operation_id || null;
        setStatus('rendering');
        setStageKey('render');
      },
      onRenderEvent: event => {
        if (!isCurrent()) return;
        if (event.operationId && renderOperationId.current && event.operationId !== renderOperationId.current) return;
        if (event.operationId) renderOperationId.current = event.operationId;
        if (event.event === 'image' || event.event === 'render_export' || event.event === 'error') {
          void reconcile(params.sessionId, ac.signal, event.operationId || params.idempotencyKey);
        }
      },
      onConnectionLost: () => {
        if (isCurrent()) void reconcile(params.sessionId, ac.signal, renderOperationId.current || params.idempotencyKey);
      },
      onError: (message, kind) => {
        if (isCurrent() && kind !== 'network') setError(message);
      },
    }, ac.signal);
    if (!isCurrent()) return false;
    // Keep a low-frequency durable watchdog even with a healthy socket: an ack
    // or chat.done is not completion of the queued image render.
    await reconcile(params.sessionId, ac.signal, renderOperationId.current || params.idempotencyKey);
    if (completed.current && generation.current === commandGeneration) ac.abort();
    return transport.ok || completed.current;
  }, [reconcile]);

  const sendTurn = useCallback(async (args: SendTurnArgs) => {
    if (locked.current || unavailable) return false;
    // Resolve uncertainty before accepting another edit.
    if (operation.current?.status === 'running') return false;
    pendingArgs.current = args;
    setConceptPreview(null);
    locked.current = true; setStatus('creating');
    let sid = sidRef.current;
    if (!sid) {
      const creating = generation.current;
      const created = await createChatSession(args.imageOutputMode, servicePurchaseId);
      if (creating !== generation.current) return false;
      if (!created.success || !created.data) { setError(created.error || siteText("خطا در ایجاد گفتگو")); setStatus('error'); locked.current = false; return false; }
      sid = created.data.sessionId; sidRef.current = sid; setSessionId(sid);
      if (created.data.resumed) {
        setTurnAccepted(true);
        setStatus('idle');
        locked.current = false;
        return true;
      }
    }
    const { imageOutputMode: _imageOutputMode, ...turnArgs } = args;
    const baseVersionId = args.baseVersionId ??
      (versionsRef.current.length || currentExecution ? 'current' : viewedRef.current);
    const params: StreamTurnParams = { ...turnArgs, sessionId: sid, images: args.images || [], baseVersionId, idempotencyKey: crypto.randomUUID() };
    following.current = args.draftRevision == null && !publishedRef.current;
    if (publishedRef.current && viewedRef.current === 'current' && versionsRef.current.length) {
      viewedRef.current = versionsRef.current[versionsRef.current.length - 1].version_id;
      setViewedId(viewedRef.current);
    }
    if (publishedRef.current) {
      try { sessionStorage.setItem(`redesign-view:${sid}`, viewedRef.current); } catch { /* optional view memory */ }
    }
    if (params.action === 'revise_design_draft' || params.action === 'render_product_draft') trackPostDesign('revision_request', params.idempotencyKey);
    intent.current = params;
    if (args.text.trim() || args.images?.length) {
      setMessages(old => [...old, { id: params.idempotencyKey, role: 'user', text: args.text, imageUrl: args.images?.[0] }]);
    }
    return execute(params);
  }, [execute, unavailable, currentExecution, servicePurchaseId]);

  const retry = useCallback(async () => {
    const sid = sidRef.current;
    if (locked.current) return;
    if (!sid) { if (pendingArgs.current) await sendTurn(pendingArgs.current); return; }
    locked.current = true;
    controller.current?.abort();
    const ac = new AbortController(); controller.current = ac;
    const retryGeneration = ++generation.current;
    const isCurrent = () => generation.current === retryGeneration
      && sidRef.current === sid
      && !ac.signal.aborted;
    const loaded = await loadChatSession(sid, viewedRef.current);
    if (!isCurrent()) return;
    if (!loaded.success) { setError(loaded.error || siteText("ارتباط برقرار نشد")); locked.current = false; return; }
    const ops = (loaded.data as SessionPayload).operations || [];
    const active = ops.find(o => o.status === 'running');
    const failed = ops.find(o => o.operation_id === operation.current?.operation_id) || ops.find(o => o.idempotency_key === intent.current?.idempotencyKey) || ops[0];
    if (active) { await reconcile(sid, ac.signal, active.operation_id); return; }
    if (failed?.status === 'failed' && failed.kind === 'render') {
      renderOperationId.current = failed.operation_id;
      const result = await requestRender({
        sessionId: sid,
        idempotencyKey: failed.idempotency_key,
        signal: ac.signal,
        onEvent: event => {
          if (!isCurrent()) return;
          if (event.operationId && renderOperationId.current && event.operationId !== renderOperationId.current) return;
          if (event.operationId) renderOperationId.current = event.operationId;
          if (event.event === 'say') {
            const data = event.data as { delta?: unknown };
            if (typeof data?.delta === 'string') setStage(data.delta.trim());
          }
          if (event.event === 'image' || event.event === 'render_export' || event.event === 'error') {
            void reconcile(sid, ac.signal, event.operationId || failed.operation_id);
          }
        },
        onConnectionLost: () => {
          if (isCurrent()) void reconcile(sid, ac.signal, failed.operation_id);
        },
      });
      if (!isCurrent()) return;
      if (!result.success) { setError(result.error || siteText("خطا در ساخت تصویر")); locked.current = false; return; }
      setStatus('rendering');
      // A non-terminal ack must retain an operation identity for live pushes;
      // fall back to the durable session state if an older server cannot supply it.
      await reconcile(sid, ac.signal, failed.operation_id);
    } else if (failed?.status === 'failed' || (!failed && intent.current)) {
      if (intent.current) await execute(intent.current);
      else if (failed?.kind === 'text_turn' && failed.idempotency_key) {
        // The server restores the original durable request for this key. Only
        // the user's explicit Retry action can resubmit it after a reload.
        await execute({ sessionId: sid, idempotencyKey: failed.idempotency_key,
          text: '', images: [], action: failed.action, baseVersionId: failed.base_version_id || 'original', draftRevision: failed.draft_revision,
          revisionApproval: failed.revision_approval, initialRecoveryId: failed.initial_recovery_id });
      }
      else {
        setError(siteText("جزئیات درخواست قبلی مشخص نیست؛ دوباره تلاش کن."));
        locked.current = false;
      }
    } else { await reconcile(sid, ac.signal); }
  }, [execute, reconcile, sendTurn]);

  useEffect(() => {
    const resume = () => {
      const sid = sidRef.current;
      if (!sid || locked.current || document.visibilityState === 'hidden') return;
      if (!controller.current || controller.current.signal.aborted) controller.current = new AbortController();
      void reconcile(sid, controller.current.signal);
    };
    window.addEventListener('online', resume);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', resume);
    return () => {
      window.removeEventListener('online', resume);
      window.removeEventListener('focus', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [reconcile]);

  const selectChip = (groupId: string, chipId: string) => {
    if (chipId.endsWith(':open-chat')) { window.dispatchEvent(new Event('homa-redesign-focus-composer')); return; }
    const group = chipGroups.find(g => g.id === groupId);
    if (group?.revisionApproval) return;
    const label = group?.chips.find(c => c.id === chipId)?.label;
    if (label) void sendTurn({ text: label });
  };
  const refreshServicePackage = useCallback(async () => {
    const sid = sidRef.current;
    if (!sid) return;
    const result = await loadChatSessionStatus(sid);
    if (result.success && sidRef.current === sid) setServicePackage((result.data as SessionPayload).service_package);
  }, []);

  return { servicePackage, refreshServicePackage, conceptPreview, sessionId, projectRoom, messages, chipGroups, versions, usesPublishedVersions, currentExecution, analysisPreview, currentBaseVersionId, originalImage, viewedId, selectVersion, selectedVersion: versions.find(v => v.version_id === viewedId), status, stage, stageKey, error, unavailable, hydrating, turnAccepted, busy: ['creating', 'streaming', 'rendering'].includes(status), sendTurn, selectChip, retry, readyId, newVersionReady: !!readyId && viewedId !== readyId };
}
