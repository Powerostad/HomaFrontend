// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';

const { send, track } = vi.hoisted(() => ({ send: vi.fn(), track: vi.fn() }));
vi.mock('@/utils/apiClient', () => ({ apiPost: send }));
vi.mock('./postDesign', () => ({ trackPostDesign: track }));
vi.mock('@/utils/umami', () => ({ umamiTrackAggregate: vi.fn() }));

it('does not await or block the merchant action when analytics fails', async () => {
  const { recordStudioObservation } = await import('./campaignMeasurement');
  send.mockRejectedValueOnce(new Error('offline'));
  const scope = { session: 'fixture-session', version: 'v1', campaign: true };
  const sku = { studioItemId: 'item', studioProductId: 7 };
  expect(recordStudioObservation(scope, 'store', sku)).toBeUndefined();
  await Promise.resolve();
  await Promise.resolve();
  send.mockResolvedValue({ success: true });
  recordStudioObservation(scope, 'store', sku);
  recordStudioObservation(scope, 'store', sku);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send).toHaveBeenLastCalledWith('/recommendations/chat/sessions/fixture-session/observation/', {
    kind: 'store', version_id: 'v1', element: 'item', product_id: 7, variant_id: null,
  });
  expect(track).toHaveBeenCalledWith('store_exit', expect.any(String));
});

it('does not send a first-party touch for a private studio link with unapproved UTM values', async () => {
  const { recordCampaignVisit } = await import('./campaignMeasurement');
  sessionStorage.clear();
  history.replaceState({}, '', '/studio/chat/private?utm_source=private&token=secret');
  const calls = send.mock.calls.length;
  expect(await recordCampaignVisit('landing')).toBeUndefined();
  expect(send.mock.calls.length).toBe(calls);
});

