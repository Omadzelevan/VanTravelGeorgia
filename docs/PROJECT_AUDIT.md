# Initial audit · 280a3d7

Clean shallow checkout. Reviewed the route tree, catalog and translation data flow, API middleware, persistence, scheduler, mail tracking, admin controls, staff instructions, Vite, Netlify and CI. Chromium on localhost with external requests blocked covered home at 1360 and 390, a tour, blog and missing article, all three policy pages, admin login and unknown route. Cold database startup exposed fallback behavior. No production inspection or provider calls. See QA for measurements.

|Observation|Severity|Business impact|Effort|Priority|
|---|---|---|---|---|
|Sample data appears on fetch failure, mixes with stored tours and feeds static offers independently of publication|Critical|Wrong sales and search promises|M|P0|
|Request URLs and exception stacks logged, proxy trust fixed at one hop|High|Privacy and rate control|S|P0|
|Calendar validation accepts normalized invalid dates and depends on server timezone. Staff writes can race|High|Disputed departures and emails|M|P0|
|Four remote hero photos, generic mountain imagery, rotating card galleries, repeated tour fetch and nested actions|High|Blank first screen offline, bandwidth and lost leads|M|P1|
|Unknown paths leave only navigation. Language in storage alone. Sitemap timestamps synthetic|Medium|Soft errors, weak discovery|M|P1|
|CI only lint/build. Admin bundled for enabled builds. No provider receipt verification|High|Release and operational risk|M|P1|
|Scheduled and manual retries can overlap, no inventory lock|High|Conflicting messages, overselling if staff skip checks|L|P1|
|Unverified service copy, policies, contacts and prices|Critical|Trust and launch blocker|Owner|P0|

Preserve request references, manual acceptance, consent gated reviews, role checks, CMS, currency-separated reporting and backup guidance. About, reviews and contact are home sections. No payment checkout. A pending request cannot establish capacity or earned revenue.
