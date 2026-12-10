import { umamiTrackAggregate } from '@/utils/umami';
import { classifyAcquisition } from './acquisition';

// Imported by the app's eager Explore route, before React Router can change the URL.
// Keep only the derived category, not the initial URL or referrer.
function isOrganicExploreEntry() {
  if (typeof window === 'undefined' || window.location.pathname !== '/explore') return false;
  const navigation = window.performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'navigate') return false;
  return classifyAcquisition(window.location.href, document.referrer).acquisition_source === 'organic_search';
}

const organicEntry = isOrganicExploreEntry();
let landingTracked = false;
let categoryTracked = false;

export function trackExploreOrganicLanding() {
  if (!organicEntry || landingTracked) return;
  landingTracked = true;
  umamiTrackAggregate('explore_organic_landing', { source: 'organic_search' }, '/explore');
}

export function trackExploreCategorySelection() {
  if (categoryTracked) return;
  categoryTracked = true;
  umamiTrackAggregate('explore_category_selected', { source: organicEntry ? 'organic_search' : 'other' }, '/explore');
}
