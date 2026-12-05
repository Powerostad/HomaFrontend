# HOMA SEO foundation

Owner: HOMA engineering/content. Canonical origin: `https://myhoma.ir`.
Implementation date: 2026-09-10. Local validation is not production deployment,
indexing, or acquisition evidence.

## Deployable frontend

The SEO CI gate builds `deploy/openai/Dockerfile` from the repository root.
The Dockerfile packages the Vite output and the compiled blog renderer; it does
not build the application or start `server.mjs`. Nginx serves assets, the static
sitemap and the generated `/support`, `/privacy` and `/terms` documents. It
proxies other document requests to `render-bot.mjs`, which serves pre-rendered
marketing HTML, delegates `/blog` to `blog-http.mjs`, and applies
`public-documents.mjs` for status and redirects. Despite the filename, browser
and crawler requests take the same document path. The marketing HTML is built
from `src/seo/marketingEntry.tsx`; the journal renderer is built from
`src/blog/entry.tsx` and reads the configured `BLOG_API_URL` at runtime.

`/explore` uses `PublicShowcase`, `/gallery` and `/shop` redirect to `/explore`
on a document request, and Nginx returns a noindex 404 for `/store` and its
subpaths. Known private workflows get the SPA shell with `X-Robots-Tag: noindex`;
this header is not access control. The worker uses `src/seo/routes.ts` only to
select the private offline shell, not to render public documents. The root
sitemap is generated at build time without catalog enumeration; the journal
has its own `/blog/sitemap.xml`.

### Run the image contract

From the repository root, with the locked dependencies and Docker available:

```sh
node --test scripts/public-documents.node.mjs
npm run type-check
npm test
npm run lint
npm run build
docker build -f deploy/openai/Dockerfile -t homa-seo:ci .
node scripts/seo-http-check.mjs homa-seo:ci
```

The HTTP check starts a local journal API fixture and a disposable container
published on loopback. It checks crawler/browser parity, canonical and robots
metadata, redirects and 404s, the private shell, font and video responses, and
journal success and outage behavior without a deployed API. It removes the
container and writes `reports/seo-ci/production-http.json` for CI retention.
The image build can require a base-image pull or OS packages; the test uses the
prebuilt image tag passed on the command line.

For release and rollback, retain the previous image digest and effective
runtime configuration. Verify the journal endpoint, `/health` and a rendered
homepage (the Nginx health endpoint alone does not check the document router),
raw status and headers at the CDN, `/robots.txt`, both sitemaps and core
workflows. Verify preview indexing controls on the effective responses;
`SEO_INDEXABLE` is a legacy SSR flag, not a gate for this image. If a rollback
is needed, rerun the same checks against the restored image and account for
cached CDN documents and already-installed workers.

### Recommendations only: legacy workflow URLs

| Routes | Recommendation |
|---|---|
| Generic mock funnel: `/upload`, `/precheck`, `/processing`, `/confirmation`, `/result` | Retire as a group only after checking inbound links, bookmarks and usage. Redirect an entry URL only if there is an equivalent destination; do not send a result URL to an unrelated flow. |
| Historical Studio jobs and conversations: `/studio/result/:jobId`, `/studio/chat/:sessionId` | Keep. Project and chat archives link to these routes; preserve identifiers, authentication and saved work. |
| Legacy creation: `/studio/upload`, `/studio/progress` | After verifying entry links and in-flight job recovery, consider redirecting the creation entry to `/studio`. Keep progress resumable until old jobs can finish or recover; retire only when that contract is met. |

These are follow-up decisions, not URL changes. Before implementing any of
them, check deep links, query handling, auth and saved-state recovery; align
the SPA, document router and worker contracts in the same change.

## Separate surface: legacy catalog SSR

In the original SSR architecture, Nginx served assets and proxied documents to
Node. The legacy renderer and browser hydrate the same serialized
data into the original HOMA public page structures, dispatched through
`PublicPage`. Public navigation uses document links; private React routes keep
their providers and workflows. The browser restores anonymous baskets from the
API when crossing that document boundary. The public renderer must not introduce
a replacement page shell or a competing visual system: shared Header/Footer
chrome and each public page's existing layout remain the authority.

During server rendering, product commerce uses visible safe anchors in the
existing action layout. Browser-only basket and purchase controls load after
hydration through focused slots, so private providers are never imported by the
server renderer and the initial server/client tree remains equal. This is a
rendering boundary, not a workflow replacement: after hydration, selected
variant, basket, purchase tracking, thumbnails, details disclosure, and mobile
Try-On retain their existing controls.

`src/seo/routes.ts` owns route policy, `loadPage.ts` owns public data/status,
`metadata.ts` owns head output, and `sitemap.ts` owns complete catalog snapshots.
There is no user-agent branch. Rendering starts in Persian; saved language
preferences apply after hydration. Fallback Persian content retains `lang=fa`
and RTL even when navigation switches language.

The Node cache holds public, non-personalized page data for 60 seconds, at most
500 entries, and deduplicates concurrent loads. It never forwards cookies or
authorization upstream. Required API requests time out after three seconds;
failure without a fresh entry returns uncached 503 with Retry-After. List APIs
perform exact lookups; empty matches are 404. The tracked product-detail endpoint
is deliberately not called during SSR or sitemap generation.

The sitemap is generated at startup, refreshed hourly, and published only after
both complete paginated enumerations succeed. Failed refreshes keep the previous
in-process snapshot. Restarting requires a new complete snapshot; until then the
sitemap returns 503. `/health/seo` returns 503 after 24-hour staleness or before
the first complete snapshot. `/health` checks renderer availability separately.

These are legacy SSR properties, not behavior of the deployable image above.
`server.mjs` expects a separately prepared `dist/server/entry-server.mjs`
(from `src/entry-server.tsx`) and `dist/client/index.html`; the current
`npm run build` does not produce that layout. With those compatible artifacts
available, run the legacy fixture check independently:

```sh
node scripts/seo-legacy-ssr-check.mjs
```

This check uses a loopback catalog API and writes the legacy crawl/audit output
under `reports/seo-ci/`. The crawl reconciles catalog links with the API and
sitemap and checks route status and outage behavior. `scripts/audit-seo.mjs`
is a legacy catalog audit, not a substitute for the deployable image contract.

No production release or search-engine submission is claimed by this document.

## Webmaster setup

Prefer a Search Console domain property verified with its supplied DNS TXT
record. The legacy renderer supports `GOOGLE_SITE_VERIFICATION` and
`BING_SITE_VERIFICATION`; do not assume those variables inject tags into the
built marketing documents. Verification tokens are public; account credentials
must not enter frontend configuration. Submit `https://myhoma.ir/sitemap.xml`
after the production document contract passes. Inspect `/`, `/hosts`,
`/explore` and a journal article. Record indexed/excluded counts and reported
reasons, not just submission success.

## Acquisition baseline and 28-day review

Use distinct session funnels in Umami, filtered by `acquisition_source` and
grouped by `landing_path`. Attribution is captured once per browser tab session;
query values and shared-result tokens are not recorded in URL attribution.
Campaigns, organic search, AI referrals, direct traffic and other referrals are
separate. Referrer blocking can make attribution incomplete.

| Audience | Entry | Generation/conversion events |
|---|---|---|
| AI-tool users | `acquisition_cta_clicked` with `funnel=ai_tool`, `studio_upload_viewed` | `studio_processing_started` → `studio_processing_completed` |
| Shoppers | `store_viewed` / `product_viewed` | `buy_button_clicked`, basket events; try-on has `tryon_processing_started` → `tryon_processing_completed` |

External purchase and checkout-link events are clicks or checkout intent, not
confirmed merchant sales. Preserve existing event names. Pageviews use one
explicit initial call and one per pathname change; Umami automatic pageviews
are disabled. Test with the configured collector before attributing a release.

At release day 0, export the preceding 28 complete days from Search Console and
Umami using a recorded timezone. Keep branded queries (`HOMA`, `هُما`, `هما`,
`myhoma`) separate from non-branded queries; document false positives for the
generic Persian word. Record country/device filters and query privacy omissions.
Capture impressions, clicks, CTR, position, landing pages, index coverage,
organic sessions, funnel entries, starts, completions and purchase clicks.

At +24 hours inspect renderer/sitemap health, statuses, crawling and errors.
At days 7 and 28 compare equal-length periods, annotate releases and campaigns,
and retain both denominators and raw exports. Search Console data is delayed;
do not treat missing recent days as zero. Capture Bing AI Performance citation
reporting when available. Google AI visibility shares the crawl/index/content
foundation; this release adds no special AI schema or `llms.txt`.

Field targets are mobile p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Lab traces do not
prove field performance; INP needs real interactions. Record lab device/network,
cache state, URL and date separately. Field results and 28-day acquisition
results remain pending until the deployment and measurement window exist.

## Content maintenance

For marketing pages, edit the source rendered by `src/seo/marketingEntry.tsx`
and its metadata. For legal and support documents, edit the `information.*.json`
locale files used by the static generator. `src/seo/content.ts` holds the legacy
SSR content. Keep one H1, visible question answers and crawlable links. Label
existing demo images accurately; never imply a measured guarantee.
Use real displayed rial prices for schema and toman for visible prices. Do not
invent stock, reviews, ratings, ownership, delivery or return terms. AI can help
outline/edit content, but product claims must be checked against actual behavior.
Search volumes and forecasts need measured sources.

References: [Vite SSR](https://github.com/vitejs/vite/blob/v5.4.21/docs/guide/ssr.md),
[Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics),
[Google AI features](https://developers.google.com/search/docs/appearance/ai-features),
[Bing AI Performance](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview).
