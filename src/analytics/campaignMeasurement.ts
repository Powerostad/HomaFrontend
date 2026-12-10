import { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { apiPost } from '@/utils/apiClient';
import { classifyAcquisition } from './acquisition';
import { trackPostDesign } from './postDesign';
import { umamiTrackAggregate } from '@/utils/umami';

export const BEDROOM_EDIT_CODE = 'the-bedroom-edit';
export const BEDROOM_EDIT_PATH = '/the-bedroom-edit';
const plan = BEDROOM_EDIT_CODE;
const thirtyDays = 30 * 24 * 60 * 60 * 1000;
const slug = (value: string | null) => /^[a-z0-9_-]{1,40}$/i.test(value ?? '') ? value!.toLowerCase() : '';
type Visit = { plan: string; visit_id: string; browser_key: string; source: string; medium: string; referrer_group: string };
const requests = new Map<string, Promise<string | undefined>>();

function currentVisit(): Visit | undefined {
  try {
    const url = new URL(location.href);
    const tagged = url.searchParams.get('utm_campaign') === plan;
    const purchasePage = url.pathname === '/studio' && url.searchParams.get('plan') === plan;
    if (!tagged && !purchasePage && url.pathname !== BEDROOM_EDIT_PATH) {
      const current = JSON.parse(sessionStorage.getItem('homa:campaign:visit') || 'null');
      return current && Date.now() - current.at < thirtyDays ? current.visit : undefined;
    }
    const source = tagged ? slug(url.searchParams.get('utm_source')) : '';
    const medium = tagged ? slug(url.searchParams.get('utm_medium')) : '';
    const acquisition = classifyAcquisition(url.href, document.referrer).acquisition_source;
    const referrer_group = acquisition === 'organic_search' ? 'organic' : acquisition === 'referral' ? 'other' : '';
    let browser = JSON.parse(localStorage.getItem('homa:campaign:browser') || 'null');
    if (!browser || Date.now() - browser.at >= thirtyDays) {
      browser = { id: crypto.randomUUID(), at: Date.now() };
      localStorage.setItem('homa:campaign:browser', JSON.stringify(browser));
    }
    const signature = [browser.id, source, medium, referrer_group].join('/');
    const current = JSON.parse(sessionStorage.getItem('homa:campaign:visit') || 'null');
    if (current && Date.now() - current.at < thirtyDays &&
      (current.signature === signature || !source && !medium && !referrer_group)) return current.visit;
    const visit = { plan, visit_id: crypto.randomUUID(), browser_key: browser.id, source, medium, referrer_group };
    sessionStorage.setItem('homa:campaign:visit', JSON.stringify({ signature, visit, at: Date.now() }));
    return visit;
  } catch {
    return undefined;
  }
}

export function recordCampaignVisit(event: 'landing' | 'sample' | 'checkout') {
  const visit = currentVisit();
  if (!visit) return Promise.resolve(undefined);
  const key = visit.visit_id + '/' + event;
  const previous = requests.get(key);
  if (previous) return previous;
  const request = apiPost('/recommendations/chat/campaign-visit/', { ...visit, event }).then(result => {
    if (!result.success) requests.delete(key);
    return result.success ? visit.visit_id : undefined;
  }).catch(() => { requests.delete(key); return undefined; });
  requests.set(key, request);
  try {
    if (!sessionStorage.getItem('homa:campaign:event:' + key)) {
      sessionStorage.setItem('homa:campaign:event:' + key, '1');
      umamiTrackAggregate({ landing: 'campaign_landing_view', sample: 'campaign_sample_view',
        checkout: 'campaign_checkout_started' }[event], { campaign: plan });
    }
  } catch { /* Optional reporting. */ }
  return request;
}

export function CampaignLandingMeasurement() {
  const location = useLocation();
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    if (location.pathname === BEDROOM_EDIT_PATH || query.get('utm_campaign') === plan ||
      (location.pathname === '/studio' && query.get('plan') === plan)) {
      void recordCampaignVisit('landing');
    }
  }, [location.pathname, location.search]);
  return null;
}

type Scope = { session: string; version: string; campaign: boolean };
export const StudioMeasurement = createContext<Scope | null>(null);
type Line = { studioItemId?: string; draftElementId?: string; studioProductId?: number; variantId?: number | null };
const pending = new Set<string>();

export function recordStudioObservation(scope: Scope | null, kind: 'result' | 'products' | 'store', line?: Line) {
  trackPostDesign({ result: 'result_view', products: 'products_viewed', store: 'store_exit' }[kind] as
    'result_view' | 'products_viewed' | 'store_exit', scope ? [scope.session, scope.version, kind,
      ...(line ? [line.draftElementId || line.studioItemId, line.studioProductId, line.variantId] : [])].join('/') : undefined);
  if (!scope?.campaign) return;
  const element = line?.draftElementId || line?.studioItemId;
  if (kind === 'store' && (!element || !line?.studioProductId)) return;
  const key = [scope.session, scope.version, kind, element, line?.studioProductId, line?.variantId].join('/');
  if (pending.has(key)) return;
  pending.add(key);
  void apiPost('/recommendations/chat/sessions/' + encodeURIComponent(scope.session) + '/observation/', {
    kind, version_id: scope.version,
    ...(kind === 'store' ? { element, product_id: line?.studioProductId, variant_id: line?.variantId ?? null } : {}),
  }).then(result => { if (!result.success) pending.delete(key); }).catch(() => pending.delete(key));
}

export function useStoreObservation() {
  const scope = useContext(StudioMeasurement);
  return (product: Line) => recordStudioObservation(scope, 'store', product);
}

