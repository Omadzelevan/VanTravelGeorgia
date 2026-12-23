# Installation, staging and release

## Clean machine

Use Node 22.14 or newer 22.x and npm. Run from repository root. MongoMemoryServer needs access to download an OS-compatible mongod binary on first use. For offline CI pre-stage a verified binary via MONGOMS_SYSTEM_BINARY.

```sh
npm ci
npm run lint
npm test
npx playwright install --with-deps chromium
npm run e2e
npm run build
```

The Playwright server reserves 127.0.0.1 port 5186, uses a disposable database and disables provider credentials. CHROMIUM_PATH may specify an existing Chromium executable. Use a clean local environment. For interactive development copy the example files, set CLIENT_URLS to the exact browser origin, use a unique session secret and npm run admin:password-hash. Leave MONGODB_URI unset for local backend/.data storage. Start npm run dev:server and npm run dev separately. Use /admin with VITE_ENABLE_ADMIN=true. Do not mix production and local credentials.

## Staging checklist

1. Take an encrypted managed snapshot. Restore into an isolated access-controlled environment before release. Never run reminder jobs against restored customer records with working mail credentials. Prefer synthetic staging data.
2. Run a continuously available Node API with npm run start:server. Configure NODE_ENV=production, PORT, MONGODB_URI, ADMIN_USERNAME, ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET (at least 32 random characters), CLIENT_URLS (exact comma-separated HTTPS origins), PUBLIC_SITE_URL (HTTPS origin), RESEND_API_KEY, EMAIL_FROM and ADMIN_EMAIL. Configure the proxy as described in SECURITY_AUDIT.md. Restrict CORS. Keep the scheduler on a single API instance until multi-worker delivery has been validated.
3. Confirm GET /api/health returns 200 and connected. Monitor readiness, p95 request time, status codes and failed mail counts. Page staff on sustained 503s or missed jobs. Check server clock, unique requestId and dedupeKey indexes, compound booking index and existing data compatibility. No destructive migration is required.
4. Build with VITE_SITE_URL, VITE_API_BASE ending in /api and explicit VITE_ENABLE_ADMIN. Keep analytics disabled until reviewed. Use a dedicated frontend build environment containing only public configuration. Serve dist over HTTPS using netlify.toml, Brotli or gzip and immutable hashed assets. Use an absolute HTTPS API origin if no same-origin proxy exists. Rebuild after public environment changes.
5. Inspect /, /?lang=ka, /blog, a real bilingual tour, policies, /admin, a missing path and an unpublished ID. Verify CSP, origin cookies, photos, query rewrites, canonical domain, XML and robots. A production database without published records intentionally shows an empty catalog. Reconcile any existing sample-backed reservations before switching. Do not publish demo inventory.
6. Require signed-off descriptions, photo licenses, contacts, terms, prices, cancellation handling and service capacity. With permission, test a synthetic request through staff confirmation, provider acceptance and actual inbox delivery. Check cancellation, rescheduling, review permission, retry, editor access, phone and tablet layouts. Do not release until these checks pass.

## Recovery

Record build hashes, config version and last known healthy revisions for both services. Pause incoming requests and scheduled sends if data integrity or duplicate delivery is in doubt. Restore the previous compatible application pair and configuration. Preserve all new bookings. Recheck catalog publication before reopening because legacy builds may expose samples. Database rollback is separate and requires authorization. Restore backups to a different database, reconcile post-snapshot writes and compare booking, user, tour, media, policy and mail records before cutover. See README for dump and restore commands. Assign a backup owner, recovery time and maximum data-loss target before launch. Rehearse quarterly.
