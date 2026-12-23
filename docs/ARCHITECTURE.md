# Architecture decisions

## Keep one service and one frontend

Vite builds a React client. The build also uses Vite's module loader, MemoryRouter and React static markup for the two home languages. This exposes the pitch, FAQ and local image without executing client JS or accessing a live database. React hydrates matching first visits. It mounts fresh for different language or stored consent preferences. Stored branding can supersede defaults after settings load. Dynamic URLs receive a separate app shell. The initial document for deep links remains generic until JS completes. Hosting rules are in netlify.toml. Validate rewrites and the Georgian query match on staging, since Vite preview does not emulate these rules.

The API remains authoritative for price and publication. Production serves only published MongoDB records. Development fixtures are labelled and kept out of client bundles. Concurrent catalog consumers share a pending promise by language without retaining inventory across later mounts. The detail view still fetches the whole list. Switch to GET /api/tours/:id plus projected list summaries as inventory grows.

The current stack supports a small staff and low write volume. A Next.js migration would duplicate authentication, media and deployment work. If crawl tests or social previews show dynamic content loss, render public detail and article routes with an API-backed server loader, status codes and short cache invalidated on publication. Keep booking and admin paths private. Add TypeScript at the data boundary with shared runtime validators as the next schema change, then split Admin.jsx by workflow. The current release stays in JavaScript.

## Request lifecycle

1. The browser forms a request key and retains it for unchanged retries. The server validates the local Georgia date, loads the published tour and calculates its own estimate. Calendar dates use noon UTC storage and Asia/Tbilisi day comparisons.
2. The unique key resolves racing requests. A replay with different contact or trip data conflicts. A changed booking can therefore require manual follow-up on a late retry. The reference identifies a pending request.
3. Mail acceptance is recorded separately. A transport or log failure cannot roll back a saved initial request. A unique key per reminder type, booking _id and date isolates departures. Retry claims check attempts and a one-minute cooldown. A crash between provider acceptance and log persistence still requires reconciliation.
4. Staff use authenticated role checks. A status update from the dashboard supplies expectedStatus. Mongoose version checks protect concurrent document saves. Direct note and payment updates still use last writer wins. No automatic inventory assignment, charge or refund occurs.

## Visual system

Pine backgrounds, sand reading surfaces and gold actions anchor the public pages. Display headings use Georgia with Noto Serif Georgian and platform fallbacks. Body text uses the system stack. Preserve native disclosure controls, visible focus, reduced motion and the per-person label. Use the supplied responsive photo only for its actual location.

The two gergeti WebP files are resized, compressed derivatives of [Gergeti Trinity Church and Kuru mountain range as seen from Kazbek slopes, Georgia](https://commons.wikimedia.org/wiki/File:Gergeti_Trinity_Church_and_Kuru_mountain_range_as_seen_from_Kazbek_slopes,_Georgia.jpg) by Vyacheslav Argenberg, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CSS crops by viewport. Keep attribution with redistributions. The brand WebP derives from the repository logo.
