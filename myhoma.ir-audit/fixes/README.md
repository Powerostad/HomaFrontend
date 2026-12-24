# Fix kit — myhoma.ir

Start with [the action plan](../ACTION-PLAN.md). Nothing in this directory has been deployed.

## `/explore` initial head

Merge these into the public catalog route’s server template, replacing generic equivalents rather than appending duplicate tags. Make hydrated metadata match. These tags alone do not solve the missing initial catalog content.

```html
<title>ایده‌های انتخاب محصول | HOMA</title>
<meta name="description" content="ایده‌های انتخاب مبلمان، فرش، پرده، روشنایی و وسایل خانه را در هما بر اساس دسته‌بندی مرور کنید.">
<link rel="canonical" href="https://myhoma.ir/explore">
```

Serve the visible Persian H1 and stable category anchors in the same response. Verify with a raw HTTP GET and after hydration; expect exactly one canonical and links that work as normal anchors.

## TO CONFIRM

- Which catalog categories merit their own indexable landing pages; do not make every filter combination a sitemap URL.
- Whether English organic landing pages are intended. Do not deploy blanket `hreflang` or global canonical changes before deciding.
- Which utility routes should be crawlable but `noindex`, and which require authentication. Do not overwrite the present robots policy.
- Verified facts for any new Organization or Product markup, including public profiles, genuine merchant identity, currency, price, availability and destination. Existing homepage and blog schema need no wholesale replacement based on this audit.
