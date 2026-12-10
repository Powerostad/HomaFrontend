import { umamiTrackAggregate } from '@/utils/umami';

type Interaction = 'result_view' | 'product_view' | 'alternative_request' | 'product_select' | 'store_exit' |
  'revision_request' | 'job_started' | 'job_succeeded' | 'job_failed' | 'version_view' | 'project_return' |
  'products_viewed' | 'before_after_compared' | 'draft_saved' | 'revision_published' |
  'project_started' | 'photo_accepted' | 'style_selected' | 'brief_submitted' | 'budget_submitted';

// The local key is for deduplication only. Neither IDs nor user input enter event data.
const seen = new Set<string>();
export function trackPostDesign(event: Interaction, localKey?: string) {
  if (localKey) {
    const key = 'homa:post-design:' + event + ':' + localKey;
    if (seen.has(key)) return;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch { /* Optional storage. */ }
    seen.add(key);
  }
  umamiTrackAggregate('studio_' + event, {});
}
