// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { PerformancePanel } from './PerformancePanel';
import { loadStudioPerformance, refreshSessionExpenses } from '../services/redesignChatService';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', dir: () => 'ltr' } }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'owner' } }) }));
vi.mock('../services/redesignChatService', () => ({ loadStudioPerformance: vi.fn(), refreshSessionExpenses: vi.fn() }));
vi.mock('@/components/ui/tabs', () => ({
  Tabs: ({ children, onValueChange }: { children: React.ReactNode; onValueChange: (value: string) => void }) => <div onClick={() => onValueChange('performance')}>{children}</div>,
  TabsList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TabsTrigger: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
  TabsContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
it('loads only when opened, keeps unknown costs unknown, and waits for processing', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(loadStudioPerformance).mockResolvedValue({ success: true, data: {
    status: 'ready', runs: [], spans: [
      { id: '1', name: 'product.need', duration_ms: 210, status: 'success', metrics: { step: 'need_2' } },
      { id: '2', name: 'product.retrieval', parent_span_id: '1', duration_ms: 12.5, status: 'timeout', metrics: { queue_wait_ms: 3 } },
      { id: '3', name: 'embedding.batch', duration_ms: 0.5, status: 'success', metrics: { cache_hit: true } },
    ], summary: { trace_elapsed_timestamp_ms: 1200, api_calls: 1, estimated_cost_usd: 0.00014, tokens: { input_tokens: null, output_tokens: null } },
  } });
  vi.mocked(refreshSessionExpenses).mockResolvedValue({ success:true, data:{ expenses:{ status:'partial', known_usd:'0.00012345', text_usd:'0.00012345', image_usd:null, known_paid_toman:null, known_grant_toman:null, unknown_calls:1, pending_receipts:0, checked_at:null } } });
  const container = document.createElement('div');
  const root = createRoot(container);
  try {
    await act(async () => root.render(<PerformancePanel sessionId="owned" busy={false} />));
    expect(loadStudioPerformance).not.toHaveBeenCalled();
    await act(async () => container.querySelector('button')!.click());
    expect(loadStudioPerformance).toHaveBeenCalledWith('owned');
    expect(container.textContent).toContain('studioDiagnostics.unknown');
    expect(container.textContent).toContain('0.00014 USD');
    expect(container.textContent).toContain('0.00012345 USD');
    expect(container.textContent).toContain('studioDiagnostics.text');
    expect(container.textContent).toContain('studioPerformance.steps.product_retrieval');
    expect(container.textContent).toContain('12.5 studioAudit.milliseconds');
    expect(container.textContent).toContain('studioPerformance.poolWait');
    expect(container.textContent).toContain('studioPerformance.cached');
    expect(container.textContent).toContain('studioAudit.timeout');
    vi.mocked(loadStudioPerformance).mockClear();
    await act(async () => root.render(<PerformancePanel sessionId="owned" busy />));
    expect(loadStudioPerformance).not.toHaveBeenCalled();
    expect(container.textContent).toContain('studioPerformance.pending');
  } finally { await act(async () => root.unmount()); }
});
