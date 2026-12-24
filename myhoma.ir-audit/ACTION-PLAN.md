# myhoma.ir — SEO action plan

Audit: 2026-12-05 · Recheck: 2027-01-04. Recommendations only; nothing deployed.

## Quick wins · Days 1–7

| Priority | Action | Surface / effort | Dependency or unblock | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|
| High | Serve `/explore` title, description, canonical, H1, category links and useful category content in the initial response. Keep live price/inventory hydration separate where needed. | Codebase / Medium | Decide which catalog URLs should be indexable first. | Direct GET exposes unique catalog content and anchor links without JS; hydration preserves canonical and user journey. If Google’s inspected HTML already contains the full catalog, treat this as resilience, not a proven indexing failure. | Indexable catalog URLs serving substantive HTML; Search Console impressions for those URLs. |
| Medium | Decide whether to index English pages. If yes, serve stable translated URLs with locale-specific `lang`, self-canonicals and reciprocal `hreflang`; if no, leave English controls as UX and keep sitemap canonical-only. | Codebase / Medium | Product decision on English organic acquisition. | Compare raw bodies, canonical and language tags for each URL pair. Confirm Google-selected canonical after recrawl. | Shared canonical conflicts on intended English pages; impressions by locale. |
| Medium | Update internal `/gallery` links to final `/explore` destination if redirect is permanent by design. Classify basket, account, studio and checkout variants separately from public catalog pages. | Codebase / Low | Confirm intended URL policies; avoid applying one rule to all app routes. | Links requiring no redirect; utility pages excluded from sitemap and given explicit indexing policy. Do not rely on robots disallow to communicate `noindex`. | Internal redirect hops and unintended utility URLs indexed. |

## Strategic investments · Weeks 2–8

| Priority | Action | Surface / effort | Dependency or unblock | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|
| Medium | Link top buying-guide articles to relevant catalog categories with contextual Persian anchor text. Pilot rug sizing, curtains, mirror placement and lighting. | Codebase/CMS / Medium | Stable category URLs and a rendering policy. | Links appear in raw article HTML; destination matches reader intent and loads without an empty first response. | Guide-to-catalog click-through; category discovery and impressions. |
| Medium | Measure CWV before hero optimization. Test current image/video trade-offs and anonymous HTML caching without caching personalized responses. | Codebase + Hosting / Medium | Field data or repeatable mobile lab baseline. | Compare LCP, INP and CLS before/after; confirm no hydration regression, incorrect cached content or stale pricing. | p75 LCP, INP and CLS by page template. |
| Medium | Strengthen guides with attributed measurements, applicable primary sources and project-specific evidence. Add category introductions only where they help readers choose. | CMS / Medium | Editorial verification for claims, authors and imagery. | Review source links and original examples; compare engagement against equivalent untreated pages where practical. | Organic impressions by topic and guide-to-design starts. |

## 30-day recheck · 2027-01-04

1. Rerun crawl and compare both XML feeds, initial HTML, canonical pairs, internal redirects and app-route exposure.
2. In Search Console, inspect `/explore`, one intended category and one blog article; compare rendered HTML, Google-selected canonical and index status. Record impressions and clicks by page; do not infer indexing from crawl status.
3. Compare field CWV when available (LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75), or report lab results separately. Recheck structured data and guide-to-catalog links after deployment.
