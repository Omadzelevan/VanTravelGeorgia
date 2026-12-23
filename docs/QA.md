# Release evidence · 20 December 2026

## Local quality gates

Node 22.14, Chromium, isolated MongoDB 8.3.16. Baseline 280a3d7. No external mail, customer records or production credentials.

|Check|Outcome|
|---|---|
|ESLint, Vite build and localized static render|Passed. Both generated documents contain headings before JS. Separate Chromium smoke check mounted both languages, loaded the catalog and found three alternate links without page exceptions.|
|Node test runner|3 passed. Calendar edge cases, duplicate posts in parallel, idempotency conflicts, role checks, publication lifecycle, staff conflicts, provider failure, same-day reminder isolation, sitemap and production catalog isolation.|
|Playwright|6 passed. Request through receipt at 390, 768 and 1360 pixels. Includes filtering, search, language change, dialog dismissal, schema parsing, detail selection and mobile shortcut. Separate admin and unknown route, Georgian navigation and policy, and desktop home axe tests.|
|Accessibility|No violations from the selected axe WCAG A/AA tags on the English home fixture. This excludes full manual keyboard, assistive technology and full-site conformance evaluation.|
|Dependency audit|Initial production audit 14 findings. Full npm audit after lock refresh reported zero at run time.|
|Email|No credentials. Failed provider calls created failed mail records and preserved requests. Actual delivery and retry after provider recovery remain unverified.|

## Lighthouse 12.8.2

Single local mobile navigation per build and compression mode, simulated throttling. Both builds used the same local mock API with five fixture tours, placeholder card art, empty reviews and empty settings. External HTTPS was blocked, including the original remote hero. This measures resilience under that constraint. It does not measure the baseline with its remote images successfully delivered. A first attempt with external card URLs stalled and was discarded. The controlled runs used local card URLs for both builds. Scores can vary and the API excludes real database latency.

|Metric|Baseline plain|Updated plain|Baseline gzip|Updated gzip|
|---|---:|---:|---:|---:|
|Performance|58|86|69|90|
|Accessibility|100|100|100|100|
|Best Practices|96|100|96|100|
|SEO|100|100|100|100|
|LCP seconds|6.27|3.45|4.79|2.29|
|CLS|0|0|0|0|
|Total blocking time ms|577|131|522|328|
|Transferred KB|723|458|453|200|

[Recorded metrics](evidence/lighthouse.json). Initial JavaScript changed from 316.30 to 306.85 kB before compression and 96.55 to 95.96 kB gzipped with default build settings. The admin module is a separate chunk when enabled. The main transfer savings came from images. A trial preload placed before the viewport meta fetched both sizes. Moving it after the viewport restored a single mobile image. Inspect the network panel on real phones with custom CMS banners. No field INP or p75 claims. Total blocking time is a separate lab measure.

Reproduce using separate builds and the updated fixture script from the repository root. Use a clean environment with no site settings. Run each command in its own terminal. Omit BENCH_GZIP for the plain comparison. Substitute the baseline dist path for the earlier build.

```sh
BENCH_GZIP=1 node scripts/benchmark.mjs dist 4195
npx lighthouse@12.8.2 http://127.0.0.1:4195/ --chrome-flags='--headless' --blocked-url-patterns='https://*' --max-wait-for-load=15000 --output=json --output-path=/tmp/mobile.json
```

## Visual review

[Desktop before](evidence/before-desktop.jpg) · [Desktop after](evidence/home-1360.jpg) · [Mobile before](evidence/before-mobile.jpg) · [Mobile after](evidence/home-390.jpg) · [Tablet](evidence/home-768.jpg) · [Georgian](evidence/ka.jpg) · [Mobile detail](evidence/detail-390.jpg) · [Admin with synthetic requests](evidence/admin.jpg)

The captures use local development servers with external images blocked. The baseline ran during cold database startup. The updated browser suite uses reduced motion. Screenshots show fixture content and local branding. Changes in viewport height and timing limit direct pixel comparisons.

## Outstanding verification

Run the full release checklist in [deployment](DEPLOYMENT.md). Open checks include real policy and article links, staging CSP, Netlify redirects, provider inbox delivery, authenticated CMS and media interactions across browsers, contact form delivery, admin role changes under load, analytics accounts, external schema checks, physical device accessibility, production backup restore and live traffic metrics. The CI workflow was exercised through its constituent commands locally. No remote workflow or deployment ran here.
