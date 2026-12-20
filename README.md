# VanTravelGeorgia

Bilingual React website with an Express API and MongoDB-backed booking requests. Requests are saved with a unique reference and start as `pending`. The first customer email confirms receipt only; staff must confirm availability from the admin panel.

## Local setup

1. Install Node.js 22.14+ (22.x) and run `npm ci`.
2. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`.
3. Use a local MongoDB URI or leave `MONGODB_URI` empty for the development database. Set `CLIENT_URLS` to the Vite origin.
4. Create the first admin password hash with `npm run admin:password-hash` and copy it to `ADMIN_PASSWORD_HASH`. Set `ADMIN_USERNAME` and a long random `ADMIN_SESSION_SECRET` (at least 32 characters).
5. For email, set `RESEND_API_KEY`, a verified `EMAIL_FROM`, and `ADMIN_EMAIL`.
6. Run `npm run dev:server` and `npm run dev`. The admin page is `/admin`; set `VITE_ENABLE_ADMIN=true` in the frontend `.env`.

## Production deployment

Deploy the frontend and Express API separately, and use managed MongoDB. Configure these private API environment values: `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`, `CLIENT_URLS`, and `PUBLIC_SITE_URL`. The last two must match the deployed frontend origin and its HTTPS canonical domain. The API host must support HTTPS. Configure `VITE_API_BASE`, `VITE_SITE_URL`, and `VITE_ENABLE_ADMIN=true` in the frontend build environment and rebuild after changing them. The frontend's `robots.txt` points to the API's dynamic `/api/seo/sitemap.xml`, which includes currently published tours and blog posts.

Never put passwords, session secrets, database URLs, or email provider keys in `VITE_*` variables; those values become public in the website files. Restrict access to provider dashboards and database credentials.

## Admin and content management

The first admin account is created from the configured bootstrap username and password hash on its first successful login. Admins can create editor/admin accounts, manage bookings, tours, posts, reviews, site settings, and retry failed emails. Editors can manage tours, posts, and reviews. The final active admin cannot be disabled or demoted.

See [docs/STAFF_GUIDE.md](docs/STAFF_GUIDE.md) for the English and Georgian staff instructions. Editors may prepare content, but only an admin can publish it; editing a live item sends it back to draft for approval.

Tour, post, review, media, and settings records are stored in MongoDB. Admins and editors can upload JPEG/PNG/WebP files up to 8 MB in the image library; the API checks file signatures and will not delete an image while the site references it. Public reviews require publication consent and a source URL. Only publish genuine reviews with the customer's permission. Admins can review account and content changes in the change history; passwords and submitted form contents are excluded.

## Emails and scheduled work

Booking receipts, staff notifications, confirmation/cancellation messages, reminders, and review requests are recorded in the email log. A scheduler checks every 15 minutes; it needs the API process and database to be running. Failed messages can be retried from the admin panel, up to ten attempts. Email delivery depends on valid provider credentials, verified sender/domain, and provider availability; monitor the log after launch.

## Backup and recovery

Enable automated point-in-time backups/snapshots in the managed MongoDB provider and restrict restore privileges. Before major content or deployment changes, take a fresh snapshot. For a manual archive, run `mongodump --uri "$env:MONGODB_URI" --archive="vantg-backup.gz" --gzip` in PowerShell on a secured machine. Restore to a separate database first with `mongorestore --uri "$env:RESTORE_MONGODB_URI" --archive="vantg-backup.gz" --gzip`; verify bookings, users, tours, posts, settings, and email logs before pointing the API at it. Keep encrypted backups, limit retention/access, and periodically rehearse restoration. Never commit backup archives or database credentials.

## Business launch checklist

Before accepting real bookings, replace sample tour content and prices with approved facts, add the real domain and verified email sender, set accurate business contact/social details in Admin → Settings, and provide approved bilingual privacy, cancellation, and terms text. Add durable image URLs and confirm all email templates, schedules, and timezone assumptions with staff. Analytics runs only after visitor consent and only when a valid `VITE_GA_MEASUREMENT_ID` is configured. The project does not process payments. Verify production from the deployed domain, including a real test booking, receipt, staff confirmation, email failure/retry, role permissions, and physical phones/tablets.

## Useful API routes

- `GET /api/health` — API/database readiness
- `GET /api/tours`, `GET /api/tours/:id` — public tour catalog
- `GET/POST/PUT /api/tours/manage...` — authorized tour management
- `POST /api/bookings` — create a pending booking request
- `GET /api/bookings`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/date`, `PATCH /api/bookings/:id/price`, `PATCH /api/bookings/:id/payment` — admin booking management
- `GET/POST/PUT /api/content...` — posts/reviews and management
- `GET/PUT /api/settings` — public site settings and admin updates
- `GET /api/email-logs`, `POST /api/email-logs/:id/retry` — admin email operations
- `GET /api/media/:id`, `POST /api/media/manage`, `DELETE /api/media/manage/:id` — public image delivery and protected media management
- `GET /api/admin/audit` — administrator change history
- `GET /api/seo/sitemap.xml` — dynamic sitemap for published tours and posts

## Improvement branch

Read [deployment and rollback](docs/DEPLOYMENT.md) and [security review](docs/SECURITY_AUDIT.md) before release. The production API deliberately serves only published database tours. Run the API and client separately during development. Set NODE_ENV=production on the production API. Confirm that any formerly sample-backed routes have verified database equivalents.

See [initial audit](docs/PROJECT_AUDIT.md), [roadmap](docs/IMPROVEMENT_PLAN.md), [architecture and image attribution](docs/ARCHITECTURE.md), [commercial plan](docs/BUSINESS_STRATEGY.md), [search strategy](docs/SEO_STRATEGY.md) and [QA evidence](docs/QA.md).
