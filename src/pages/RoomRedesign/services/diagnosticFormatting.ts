import type { StudioPerformanceReport } from './redesignChatService';

type TimingSpan = StudioPerformanceReport['spans'][number];

// Keep execution order. Interleaved parallel work belongs to its actual parent.
export function timingRows(spans: TimingSpan[]) {
  const byId = new Map(spans.map(span => [span.id, span]));
  return spans.map(span => {
    let node: TimingSpan | undefined = span;
    const seen = new Set<string>();
    while (node && node.name !== 'product.need' && !seen.has(node.id)) {
      seen.add(node.id);
      node = node.parent_span_id ? byId.get(node.parent_span_id) : undefined;
    }
    const index = node?.name === 'product.need' && /^need_\d+$/.test(String(node.metrics?.step))
      ? Number(String(node.metrics?.step).slice(5)) : undefined;
    return { span, index };
  });
}

export function stageKey(name: string): string {
  if (/search|retriev|embedding/.test(name)) return 'search';
  if (/server_scene_design/.test(name)) return 'design';
  if (/scene_analysis|opening_scene/.test(name)) return 'analysis';
  if (/(?:compact_)?image[-_]first[-_]extract|flow-timing-\d+-extract-/.test(name)) return 'extraction';
  if (/(?:compact_)?image[-_]first[-_]match|flow-timing-\d+-match-/.test(name)) return 'matching';
  if (/image|render/.test(name)) return 'image';
  if (/validation/.test(name)) return 'validation';
  if (/text|refine|finalize/.test(name)) return 'conversation';
  return 'other';
}

export function durationParts(milliseconds: number | null | undefined) {
  if (milliseconds == null || !Number.isFinite(milliseconds)) return null;
  const seconds = Math.max(0, milliseconds) / 1000;
  const total = seconds >= 60 ? Math.round(seconds) : Number(seconds.toFixed(1));
  return { minutes: Math.floor(total / 60), seconds: Number((total % 60).toFixed(1)) };
}
