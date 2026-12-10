// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { umamiTrackAggregate } from '@/utils/umami';

vi.mock('@/utils/umami', () => ({ umamiTrackAggregate: vi.fn() }));

const originalReferrer = Object.getOwnPropertyDescriptor(document, 'referrer');
afterEach(() => {
  history.replaceState({}, '', '/');
  if (originalReferrer) Object.defineProperty(document, 'referrer', originalReferrer);
  else Reflect.deleteProperty(document, 'referrer');
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

async function startDocument(path: string, referrer: string, type = 'navigate') {
  history.replaceState({}, '', path);
  Object.defineProperty(document, 'referrer', { configurable: true, value: referrer });
  vi.stubGlobal('performance', { getEntriesByType: () => type ? [{ type }] : [] });
  vi.resetModules();
  return import('./exploreFunnel');
}

const searchReferrer = 'https://www.google.com/search?q=private';

it('counts an organic Explore entry once across filter changes and SPA revisits', async () => {
  const { trackExploreOrganicLanding, trackExploreCategorySelection } = await startDocument(
    '/explore?category=deep-link&private=value', searchReferrer,
  );
  expect(umamiTrackAggregate).not.toHaveBeenCalled();
  trackExploreOrganicLanding();
  trackExploreOrganicLanding();
  history.pushState({}, '', '/explore?category=bedding');
  trackExploreOrganicLanding();
  history.pushState({}, '', '/gallery');
  history.pushState({}, '', '/explore');
  trackExploreOrganicLanding();
  expect(umamiTrackAggregate).toHaveBeenCalledExactlyOnceWith('explore_organic_landing', { source: 'organic_search' }, '/explore');
  trackExploreCategorySelection();
  trackExploreCategorySelection();
  expect(umamiTrackAggregate).toHaveBeenCalledTimes(2);
  expect(umamiTrackAggregate).toHaveBeenLastCalledWith('explore_category_selected', { source: 'organic_search' }, '/explore');
});

it.each([
  ['paid click ID', '/explore?gclid=private', searchReferrer, 'navigate'],
  ['paid UTM without source', '/explore?utm_medium=cpc', searchReferrer, 'navigate'],
  ['Google Ads source tag', '/explore?gad_source=1', searchReferrer, 'navigate'],
  ['Google Ads campaign tag', '/explore?gad_campaignid=private', searchReferrer, 'navigate'],
  ['missing navigation timing', '/explore', searchReferrer, ''],
  ['internal document referral', '/explore', new URL('/gallery?private=value', location.origin).href, 'navigate'],
  ['internal SPA navigation', '/', searchReferrer, 'navigate'],
  ['direct entry', '/explore', '', 'navigate'],
  ['reload', '/explore', searchReferrer, 'reload'],
  ['history restoration', '/explore', searchReferrer, 'back_forward'],
  ['search-engine lookalike', '/explore', 'https://www.google.com.example', 'navigate'],
])('does not count %s as an Explore organic entry', async (_label, path, referrer, type) => {
  const { trackExploreOrganicLanding, trackExploreCategorySelection } = await startDocument(path, referrer, type);
  history.pushState({}, '', '/explore?category=rugs');
  trackExploreOrganicLanding();
  expect(umamiTrackAggregate).not.toHaveBeenCalled();
  trackExploreCategorySelection();
  expect(umamiTrackAggregate).toHaveBeenCalledExactlyOnceWith('explore_category_selected', { source: 'other' }, '/explore');
});
