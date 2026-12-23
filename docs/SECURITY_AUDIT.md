# Defensive review and release controls

Scope is the checked-out revision, local synthetic tests and dependency metadata. No production access, invasive testing, full-history secret certification or external penetration test.

|Boundary|Implemented or retained|Residual action|
|---|---|---|
|Admin|Scrypt verification, signed HttpOnly cookie, Secure in production, expiry and active account checks. Password, role and disable changes invalidate sessions. Bootstrap now verifies before creating.|Use separate named accounts, add MFA, restrict admin origin, rate-limit at edge. Rehearse lockout recovery and serialize concurrent last-admin changes. Logout clears the cookie without immediate server revocation.|
|Authorization|Mutation origin checks on protected endpoints and configured credentialed CORS. Admin-only booking and mail access. Editor tour changes return to draft.|Test every role against staging origins, including login and logout. Prefer same-site HTTPS to avoid cross-site cookie restrictions.|
|Content|React text rendering, email escaping, HTTPS validation, approved reviews, server-controlled publication. JPEG/PNG/WebP signature checks and upload size cap.|Signature checks cannot guarantee a safe decoded image. Re-encode, cap dimensions and strip metadata before publication. Keep private documents out of the public library.|
|HTTP|API no-store default with explicit media and sitemap exceptions, nosniff, Netlify CSP and restricted browser capabilities. Proxy trust disabled by default.|Restrict HTTPS connect/image hosts to verified providers. Remove inline style allowances after CSS migration. Verify TLS and HSTS at hosting layer. Rate limits are process-local, with expired buckets swept periodically.|
|Data|Booking request ID and date validation, bounded input, escaped search expressions, no new raw booking IP or user-agent fields. Request logs use route templates. Error messages and stacks filtered from logger metadata.|Existing records remain unchanged. Define retention for contacts, exports, backups, provider error details and staff logs. Do not export PII to analytics. Review log sink and reverse proxy independently.|
|Dependencies|Removed unused nodemailer and gh-pages, refreshed lockfile and upgraded Mongoose for driver advisories. New CI audit gate.|Pre-change production audit reported 14 findings including 3 critical. Updated full npm audit reported zero at check time. Validate Mongoose 9 against the deployed database version and staging data. Re-run on releases.|

## Release blockers

Use a managed secret store and scoped DB account. Set NODE_ENV=production on the API process before startup. Set TRUST_PROXY_HOPS=1 only with exactly one trusted proxy that overwrites forwarding headers and blocks direct traffic. Test client IP attribution. Never expose backend variables in frontend build settings. Reject unreviewed URLs and untrusted CMS administrators. Run an authorized private history and artifact secret scan before release. Rotate any exposed credentials through their issuer.

Validate backup restore and access controls, provider sender verification, alerts for degraded health, failed mail and elevated 5xx. Audit writes are best effort, not tamper-proof. Reconcile records after failures. A shared distributed mail queue, durable contact inbox, stronger validation of nested CMS fields and automated data retention remain open. No claim of regulatory compliance.
