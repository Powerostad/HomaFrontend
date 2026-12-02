# Google presence review — 29 November 2026

The public site was checked using HTTP responses from myhoma.ir. The November 10 production manifest was consulted, then the current running frontend image and Compose override were verified against Dokploy.

## Verified baseline

- Homepage, journal, FAQ and hosts pages return HTTP 200 with content rendered in initial HTML.
- Googlebot receives the same homepage HTML as a browser.
- HTTP and www resolve to the canonical HTTPS origin.
- Unknown pages return 404. Studio routes send a noindex HTTP header.
- robots.txt permits public crawling and lists both public and article sitemaps.
- All 16 articles currently in the journal sitemap return 200, have one H1, a matching canonical URL and BlogPosting structured data.
- Homepage social preview and organization logo URLs return 200.

## Improvements

- Shortened the homepage search description around real-room design and shopping from Iranian sellers.
- Made the hosts title and description describe accommodation and cabin interior design.
- Linked Organization, WebSite and article publishers through a stable organization ID.
- Added Persian site name and Latin alternate names, publisher logo and secondary-page breadcrumbs.
- Enabled large image previews on public pages and journal articles.
- Added complete social preview metadata to initial public HTML.
- Replaced an unrelated bedroom image preload with the homepage hero poster.

## Validation

11 focused homepage and journal tests passed. The production build passed TypeScript and generated the public documents successfully. Initial HTML metadata was parsed and checked for duplicate robots and social image tags.

## Pending Google account work

Search Console setup was attempted, but Google displayed “This service isn’t available in your country” at sign-in for the selected account. No property was created or verified. There is no Search Console performance, indexing or Core Web Vitals data available in this review.

When Google access becomes available, verify ownership of myhoma.ir, submit https://myhoma.ir/sitemap.xml and https://myhoma.ir/blog/sitemap.xml, then inspect the homepage, hosts page and an article. Use actual impressions, clicks and indexing reports to select further content work.

The automated homepage checker scored 96/100 on its limited HTML checks before these edits. This is a tool score for one page, not a Google ranking or a comprehensive site-health score.

## Release status

Prepared on codex/google-presence-20261129 with the production artifact. Publication was attempted, but Dokploy management requests repeatedly timed out. The existing public site continued returning HTTP 200. Activation of this release remains unverified.
