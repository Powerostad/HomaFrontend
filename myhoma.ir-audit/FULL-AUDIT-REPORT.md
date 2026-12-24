# myhoma.ir — live SEO audit

**2026-12-05 · SEO health score: N/A.** HOMA is a Persian-first home-design and shopping discovery platform with an editorial magazine. Homepage and article content are available in initial HTML. The biggest improvement is to make the public catalog equally discoverable without waiting for JavaScript. No evidence from this audit proves a current Google indexing failure.

[Action plan](ACTION-PLAN.md) · [Fix kit](fixes/README.md) · [Audit data](audit-data.json) · [Direct crawl](raw/crawl-direct.json)

## Coverage and limitations

| Check | Result |
|---|---|
| Network | Direct HTTP, proxy variables removed for crawl and fetch commands only. Prior proxy-blocked artifacts are not used. |
| Crawl | 52 discovered URL records; zero crawl errors; completed within link-crawl bounds. 51 distinct final URLs: `/gallery` redirects to `/explore`. This is not a full inventory of routes exposed after JS. |
| Sitemaps | `robots.txt` HTTP 200; two valid HTTP 200 XML sitemaps, 28 distinct declared URLs. `/terms` was not linked by its exact canonical URL in the raw crawl, but direct GET verified 200. |
| Rendering | Raw HTTP compared with Lightpanda’s rendered homepage and `/explore`. No pixel-accurate mobile visual or full WCAG verification. |
| Not measured | Google index status, rankings, traffic, field and lab CWV, backlinks, live assistant presence, competitor SERPs and keyword demand. No private analytics queried and no derived keywords sent to third parties. |

## Findings and weighted score coverage

| Area | Weight | Observed findings |
|---|---:|---|
| Technical SEO | 22% | **High:** `/explore` is sitemap-listed but raw response is an app shell (6 words, generic metadata, no H1 or canonical). After hydration, Lightpanda saw its unique H1, self-canonical, catalog categories and listings. Render useful category content and links in the initial response; inspect Google-rendered HTML separately. |
| Content quality | 23% | Seventeen blog articles reached in the crawl. Five category pages contain 73–114 extracted words, mainly as navigational pages; length alone is not a problem. Add original short intros, measurement examples and contextual links where they improve selection. |
| On-page SEO | 20% | **Medium:** `/blog`, its six category pages and `/blog?page=2` share a description. Differentiate useful category descriptions; keep pagination links crawlable. `/privacy?lang=en`, `/support?lang=en` and `/terms?lang=en` have English titles but canonicalize to the base routes; `/?lang=en` returns Persian homepage metadata in the raw crawl. Only change locale architecture if English organic landing pages are intended. |
| Structured data | 10% | Homepage contains parseable `Organization` and `WebSite`; crawl detected `BlogPosting` on 17 articles and `BreadcrumbList` on 25 URL records. Detection does not establish rich-result eligibility. Do not blanket-add Product or Merchant listings markup to browse pages or third-party offers. |
| Performance | 10% | **Medium, unmeasured impact:** raw homepage preloads a later bedroom image at high priority; responsive hero poster already has high fetch priority. Compare cold mobile waterfalls and identify actual LCP before changing either. One HTTP timing is not CWV. |
| AI search readiness | 10% | No AI-directed text flagged by this crawl. `/llms.txt` returned 404; optional, not an indexing fix. Identity exists in first-party markup, but off-site identity, live assistant visibility, Lighthouse Agentic Browsing and WebMCP availability were not established. |
| Images | 5% | Homepage source has 41 `img` elements; all have an `alt` attribute, 35 empty. Empty alt is valid for decorative images, not proof of failure. Confirmed exception: the footer trust-seal link has no accessible name; name the link in Persian and verify its keyboard focus. |

Weights shown for transparency; no component or aggregate scores assigned where no complete scoring baseline exists.

## Additional technical checks

- `/gallery` returns **308 → `/explore`**. Link directly to the destination if retirement is intended. Keep account, basket, studio and checkout URLs out of public acquisition sitemaps; decide crawl/index handling per route. A robots rule is not a `noindex` signal.
- `/terms` is in the sitemap, but the raw link graph discovered only language-query variants. Link to the exact canonical from canonical Persian pages where appropriate.
- The crawler recorded `/account/gallery` despite the `/account/` disallow in the separately captured robots file. The reason is unverified; do not treat that record as evidence of search-crawler access. No account data was used in this audit.
- Both declared sitemaps passed direct checks on all 28 entries: 28 HTTP 200 without redirects, 27 self-canonical in source. `/explore` was the exception. The six unlisted blog categories are sitemap candidates only if intended as standalone organic landing pages.
- Two synthetic missing paths (one root-level, one under `/blog/`) returned 404; a different root-level path returned 403. Those samples do not establish site-wide soft-404 behavior.

## Search experience and keyword opportunities

[Local opportunity table, inferred questions and content gaps](findings/cluster.json). This is a first-party intent map, not ranked demand. Start with article-to-catalog journeys: rug sizing → rugs, curtain selection → window coverings, mirror placement → mirrors, and small-room lighting → lighting. Establish stable destinations before promoting those routes. No PAA, competitor ranking, backlink authority or assistant citations were verified.

## Copy-ready first changes

1. Merge the [Persian `/explore` head snippet](fixes/README.md) into its initial response; render title, H1 and category anchors in that same response.
2. Replace any legacy internal `href="/gallery"` whose intended destination is the catalog with `href="/explore"`; preserve the external redirect.
3. Where the footer trust seal is a standalone link, add a Persian accessible name like `aria-label="نماد اعتماد الکترونیکی"`. Verify it identifies the actual linked badge and is announced by assistive technology.

See the [30-day recheck](ACTION-PLAN.md#30-day-recheck--2027-01-04) and [specialist evidence](findings/). No product changes or publication were performed.
