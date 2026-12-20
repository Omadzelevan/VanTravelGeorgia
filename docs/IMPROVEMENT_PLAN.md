# Delivery log and roadmap
1. Discovery complete for representative routes and local baseline. Owner review of all content remains P0.
2. P0 isolate samples, harden HTTP and logging.
3. P1 replace remote carousel, improve navigation, tour discovery and empty states.
4. P0 validate local calendar dates and concurrent staff changes.
5. P1 localize metadata, improve search signals and loading.
6. P1 exercise workflows in CI and browsers.
7. P1 document rollout and growth experiments.
Phase 2 implemented production catalog isolation, header defaults, rate bucket expiry and log minimization. Verify proxy topology before deployment.
Phase 3 implemented local hero, route search, single-image cards, FAQ, focus and empty states. Full theme consolidation still needed.
Phase 4 implemented Tbilisi dates, guarded retries, optimistic saves and status share. Remaining P1 durable outbox and capacity management.
Phase 5 implemented language query URLs, alternate tags, trip and breadcrumb markup, database sitemap variants, lazy admin and 404 UI. Dynamic status codes and initial HTML for CMS pages remain open.
Phase 6 added isolated regression tests and browser CI. Fixed editor publication, contact timeout reporting, mobile nav shadow and staff contrast during review.

Phase 7 completed local review, dual-language home prerender and hydration, mobile diagnostics, test evidence and operational guides. No deployment or production changes.

## Remaining backlog

|Priority|Owner and decision|Acceptance check|
|---|---|---|
|P0|Operations approves routes, capacity, prices, images, bilingual contracts and contacts|No fixture or unverified field on staging. Existing references reconciled|
|P0|Engineering stages Mongoose upgrade, hosting and mail, restores snapshot and validates cookie origins|Smoke tests and recovery rehearsal signed off with controlled recipients|
|P1|Operations and engineering agree state transitions, seat allocation and cancellation rules|Concurrent staff cannot confirm conflicting capacity. Add calendar only after the rules exist|
|P1|Engineering adds durable outbox and contact persistence with retention and provider reconciliation|Crash/retry drills preserve every request without stale confirmations|
|P1|Design and QA extend Georgian admin and public copy review, keyboard and physical device testing|Both languages reviewed by staff, WCAG manual checks completed|
|P1|Search lead tests dynamic rendering, indexing and real device speed|Verified language URLs and statuses, p75 LCP, INP and CLS for mobile|
|P2|Engineering separates administration workflows and adds runtime schemas and typed DTOs|Protected CRUD, reporting and role regression tests for each module|
|P2|Commercial lead validates concierge referrals and route content|Positive contribution after partner costs and tracked customer outcomes|
