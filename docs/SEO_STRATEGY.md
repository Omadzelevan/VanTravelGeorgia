# Search and measurement · first 90 days

## Technical baseline and decisions

Legacy builds could index demonstration offers indefinitely while real MongoDB inventory changed. The new build renders the two home introductions without contacting a live API. Netlify selects Georgian HTML for lang=ka. Catalog content remains dynamic. Tour detail, policies and posts update metadata after JavaScript. Shared pages use English at the bare path and Georgian at ?lang=ka, with explicit ?lang=en accepted and canonicalized. The internal ge code remains compatible with MongoDB. Browser preferences can affect bare URLs. Single-language posts have no inferred translation counterpart. Pair future translations by immutable group ID.

The API sitemap uses published records, escapes URLs and emits dates only for records with timestamps. Verify both origins if the sitemap is hosted separately. Prefer a same-site proxy. Unknown paths have a Netlify 404 fallback. Unknown IDs under valid dynamic routes still need a server lookup to send 404 or 410. Missing policy copy and missing records must not be indexed. Social bots that skip JS still see generic metadata on dynamic routes.

## Candidate intent map

|Unverified intent|Owner and destination|Publication gate|
|---|---|---|
|Georgia private tours, ინდივიდუალური ტურები საქართველოში|Homepage and on-page catalog|Verified inventory and company contacts|
|Tours from Tbilisi, ტურები თბილისიდან|Curated departure guide linking to tour IDs|Document pickup areas and departure frequency|
|Kazbegi day tours, ყაზბეგის ტური|Approved duration-specific tour and original road guide|Do not call the two-day fixture a day trip|
|Kakheti wine tours, ღვინის ტური კახეთში|Route with estate permissions and inclusions|Verify tastings, transport and extra fees|
|Georgia multi-day tours and travel packages|Comparison article linking to specific packages|Verify overnights, baggage and accommodation terms|
|Custom tours, Georgia airport transfers, adventure travel|Demand log only|Require operational approval before indexing|

## Calendar

* Days 1–14. Verify DNS domain ownership in Search Console. Set canonical site origin and API URL, inspect deployed robots and XML, submit sitemap and inspect both language variants with rendered HTML. Check canonical, redirects, status, alternate return links, image rights, structured data and mobile usability. Validate TravelAgency, TouristTrip, BreadcrumbList and Article in Schema.org Validator against visible facts. Check eligible types in Rich Results Test. No rich result guarantee.
* Days 15–30. Have guides answer five frequent pickup and cancellation questions. Publish one useful, reviewed bilingual route with unique original photographs, captions, map context, accessibility, seasonal constraints and named reviewer. Link it from the catalog and a relevant article. Remove inaccurate information promptly.
* Days 31–60. Use query impressions and inquiry logs to select one destination guide. Include real driving intervals, rest stops, seasonal alternatives and transparent extra costs. Cross-link approved itineraries and request independent editorial links from genuine partners.
* Days 61–90. Compare four-week search clicks, indexed URLs, CTR, qualified leads and confirmed share by market. Review mobile field vitals when data exists. Consolidate overlapping pages with redirects. Only expand where new content answers a distinct question. Recheck after every publication.

## Analytics setup

Configure a web stream and set VITE_GA_MEASUREMENT_ID only after privacy review. Disable enhanced form, history and outbound tracking that might capture field values or URLs. Verify no provider requests before consent or on rejection. Check DebugView with synthetic data and restrict retention and access. Mark generate_lead as a key event filtered by lead_type. Compare view_item, booking_form_open and tour_request leads in a session funnel. Count contact_click by channel and contact_message separately. Opens without submission are an abandonment proxy. Do not send request references, contact values, notes, payment data or booking status records. Confirmations stay in protected staff reporting.

The initial page URL strips query strings and referrer. Automatic campaign attribution is therefore limited. Consider consented allowlisted campaign codes and an in-site consent withdrawal control before activating marketing. Account setup, consent-policy review, live event verification and field measurement are outstanding.
