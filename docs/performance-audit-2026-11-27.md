# LinksBridge Performance and Architecture Audit

**Audit date:** 2026-11-27  
**Scope:** Current local working tree and development environment  
**Code changes:** Safe, web-only request optimizations are listed below. No backend, mobile, database, or production configuration changes were made.

## Executive summary

LinksBridge uses the requested stack: Next.js/React/TypeScript for web, Laravel/PHP for the API, Flutter/Dart for mobile, and PostgreSQL locally. The local PostgreSQL and Redis listeners are reachable. Baseline backend tests, web checks, and Flutter checks passed. A focused source review then identified and applied low-risk web request optimizations; web typecheck/lint and mocked browser-flow checks pass after those changes.

The strongest verified production-readiness concern is that the active Laravel configuration uses the **file cache and synchronous queue**, even though Redis is running and the architecture describes Redis-backed caching. Public listing responses also currently return `Cache-Control: no-cache, private`. This limits the benefit of shared HTTP caching and leaves background work on the request path unless deployment configuration overrides these local values.

The measured database is only **11 MB**, with 42 user tables and about 28 estimated live rows. Local timings therefore do not establish production performance or expose scale-dependent query problems. A production build, realistic load test, query-plan review with representative data, and mobile-device profiling are still needed.

The repository documentation is materially out of date: the root README says product features are not implemented and migrations have not run, while the current application exposes 52 `/api/v1` routes, the web UI contains marketplace/chat/checkout flows, and all 19 listed migrations have run locally.

## Verified environment and baseline

| Area | Observation |
| --- | --- |
| Backend | Laravel 13 / PHP 8.3 project; local active database driver is `pgsql`. |
| Database | PostgreSQL 18.6 on `127.0.0.1:5434`; database size about 11 MB; 42 user tables; estimated 28 live rows from PostgreSQL statistics. |
| Migrations | `php artisan migrate:status` showed all 19 migrations as `Ran`. |
| Redis | Listener reachable on `127.0.0.1:6379`; active Laravel cache driver is `file`, queue driver is `sync`. |
| API inventory | 52 registered `/api/v1` routes: 24 GET/HEAD, 19 POST, 4 PATCH, 3 PUT, 2 DELETE. |
| Worktree | 186 dirty paths at audit time (101 modified, 83 untracked, 2 deleted). Results describe this working tree, not a clean commit baseline. |
| Mobile devices | Flutter detected Windows, Chrome, and Edge only; no Android or iOS device/emulator was available for profile-mode measurements. |

### Local timing samples

These are exploratory measurements against local development services, not production SLOs or statistically meaningful p95 values.

| Request/page | Sample | Approximate result |
| --- | --- | --- |
| `GET /api/v1/listings` | 5 requests | 521, 335, 376, 433, 1,019 ms; median 433 ms; average 537 ms; response body 2,697 bytes. |
| `GET /up` | 5 requests | 326, 245, 254, 235, 213 ms; median 245 ms; average 255 ms. |
| `GET /api/v1/listings` response headers | One local response | `Cache-Control: no-cache, private`; no ETag or Age header. |
| `/login` | Fresh browser navigation on `localhost:3000` | TTFB about 883 ms, DOMContentLoaded 1,050 ms, load 1,301 ms; 23 resources and about 14.5 KB resource transfers in that capture. |
| `/buy` | Existing browser session | TTFB 145 ms, DOMContentLoaded 210 ms, load 398 ms; about 60 KB transferred. |
| `/chats` | Existing browser session | TTFB 81 ms, DOMContentLoaded 167 ms, load 287 ms; about 43 KB transferred. |
| Checkout | Existing browser session | TTFB 118 ms, DOMContentLoaded 232 ms, load 665 ms; about 1.07 MB across 120 resources. The largest resources were Next.js development and React development chunks. |
| `/login` after the web changes | Warm Next.js development server | TTFB 115 ms, DOMContentLoaded 166 ms, load 290 ms; three WOFF2 resources were listed. This warm capture is not directly comparable with the earlier cold capture. |

The browser captures used the **Next.js development server** and pages that had already been open. They are useful for identifying measurement needs, not for estimating production bundle size. Exploratory paint entries were also observed (for example, checkout LCP around 1.4 s and buy-page LCP around 1.9 s); they were not collected in a controlled, repeatable Web Vitals run.

## Source review and implemented changes

The source review focused on the web API/session/listing/chat/payment request paths and selected mobile, Laravel, database, and integration paths. It was not a line-by-line review of every screen, controller, or migration.

### Implemented web optimizations

- The shared web API client now accepts and forwards `AbortSignal` values for selected React Query reads: session, filtered listings, listing details, payment summaries, chat inbox/messages, and seller setup/listing details. Aborted fetches are rethrown as cancellations instead of being converted into network errors. The Next.js proxy passes request cancellation upstream and combines it with the existing 25-second Laravel fetch timeout, allowing obsolete reads to stop when their query key changes or their observer is removed.
- Login and registration previously invalidated the `["me"]` session query immediately after requesting an OTP, before authentication had happened. Those unnecessary invalidations are removed. Successful OTP verification already returns a user, so the web now places that user in the session query cache instead of waiting for another `/auth/me` request.
- `Geist_Mono` was imported globally but no `font-mono` or `font-geist-mono` use exists in `web/`. Its unused font import and CSS variable were removed. The pre-change browser capture listed four WOFF2 resources, including one 23,408-byte font transfer; the post-change capture listed three WOFF2 resources. This is a local development-server resource observation, not a production bundle-size claim.

### Other source-level findings

- Laravel's public listing endpoint eager-loads its principal relationships and paginates results, with a maximum page size of 50. Keyword matching uses leading-wildcard `LIKE`, which is not served efficiently by an ordinary B-tree index. No query or index change was made without representative data and a query plan.
- Chat inbox and message reads currently return unpaginated collections. Adding pagination or changing polling behavior would affect client behavior/API expectations, so it was not changed in this pass.
- Reference endpoints use short cache TTLs (60–300 seconds). Redis is reachable locally, but the active Laravel cache and queue drivers remain `file` and `sync`.
- Listing media can use short-lived S3 temporary URLs when the media disk is set to S3; the local filesystem default remains `local`. No live S3 credentials or bucket were used.
- Razorpay verification performs server-side signature and provider payment/order checks. No live payment was initiated; the live gateway configuration and external credentials are not available for verification.
- Firebase messaging packages are present, but no Firebase initialization, messaging client, or notification-send flow was found in the reviewed mobile/backend source. There is no active Firebase path to optimize or end-to-end test.
- Mobile Dio already configures connect/send/receive timeouts and a guarded optional fallback URL. The app's active OTP screen consumes the user returned by verification; the separate session provider's extra `/me` request is not used by that screen, so mobile auth code was left unchanged.

### Post-change browser checks

- With mocked auth endpoints, requesting an OTP caused no additional `/auth/me` request, and successful OTP verification navigated to the dashboard without an additional `/auth/me` request. The development browser observed two initial `/auth/me` requests before each action; this is a dev-mode observation, not a production request-count guarantee.
- Changing the marketplace filter produced an aborted request for the obsolete `keyword=slow` listing query (`net::ERR_ABORTED`). The automated route-mock handler did not consistently attach to that request, so this is a cancellation smoke check rather than a deterministic latency benchmark.
- These checks preserve the OTP route and dashboard navigation. No real OTP, Razorpay payment, or user data was used.

### Files changed in the optimization pass

- Web requests/auth: `web/lib/api/client.ts`, `web/lib/api/laravel.ts`, `web/app/api/auth/[action]/route.ts`, `web/app/api/proxy/[...path]/route.ts`, `web/features/auth/use-session.ts`, `web/features/marketplace/api.ts`, `web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/app/verify-otp/verify-otp-form.tsx`.
- Web query consumers/assets: `web/features/businesses/businesses-explorer.tsx`, `web/app/dashboard/page.tsx`, `web/app/businesses/[slug]/page.tsx`, `web/app/buy/checkout/[slug]/page.tsx`, `web/features/marketplace/razorpay-checkout-button.tsx`, `web/features/chat/chat-page.tsx`, `web/app/seller/listings/[id]/edit/page.tsx`, `web/app/seller/setup/[registryId]/page.tsx`, `web/app/layout.tsx`, `web/app/globals.css`.
- Audit report: `docs/performance-audit-2026-11-27.md`.

## Findings and recommended priorities

### P1 — Ensure production uses Redis and asynchronous workers

The local runtime reports `cache_driver=file` and `queue_driver=sync`; Redis is reachable but is not the active cache or queue backend. Synchronous queue execution can add mail, notification, and other job work to request latency. File cache is local-process/filesystem oriented and does not provide a shared cache across multiple application instances.

**Recommendation:** Verify staging and production environment settings explicitly use Redis for cache, queue, and shared rate-limit state where appropriate. Run queue workers as separately monitored/scalable processes. Keep local defaults documented as local-only if that is intentional. Load-test before changing production settings.

### P1 — Reconcile architecture and setup documentation with the running product

The root `README.md` says that features are not implemented and migrations have not been run. `architecture.md` also describes the applications as toolchains without product screens. In the audited environment, the web app exposes buy/chat/checkout screens, the API has 52 versioned routes, and all 19 migrations have run.

`docs/architecture/01-system-architecture.md` describes Redis-backed cache usage, while the active local Laravel configuration is file cache and synchronous queue. These may be deliberate local settings, but the environment distinction is not clear in the root documentation.

**Recommendation:** Update the setup and architecture documentation after confirming which statements describe the current intended production architecture. Document local versus staging/production service drivers and migration state. Do not treat this report as authorization to change application behavior.

### P1 — Establish a production-like performance baseline before optimizing queries

The local database has very little data and browser/API traffic is from development services. The listing endpoint's observed median was about 433 ms, with a 1,019 ms sample, but these results cannot distinguish application work, cold start, local database latency, or development-server overhead. There is not enough data to make reliable claims about N+1 queries, index selectivity, or production capacity from these timings alone.

**Recommendation:** Seed a representative dataset; record query counts and durations per critical API flow; inspect `EXPLAIN (ANALYZE, BUFFERS)` for listing search, chat inbox/messages, payment summary, and admin payment queries; repeat load tests at expected concurrency. Capture p50/p95/p99 and error rates, not only single-request timings.

### P2 — Review caching policy for public GET endpoints

The local public listings response sends `Cache-Control: no-cache, private`, and has no ETag or Age header. This prevents ordinary shared-cache reuse of that response. The architecture document describes listing-list cache keys, but runtime configuration and code-level cache coverage were not exhaustively reviewed in this audit.

**Recommendation:** Determine whether listing results are intentionally user-specific (for example, because of reservation visibility or authenticated fields). If a response is truly public and stable for a bounded period, consider a separately defined public cache policy and invalidation strategy. Do not make personalized or confidential responses publicly cacheable.

### P2 — Resolve static-analysis and formatting debt

- `vendor/bin/pint --test` failed on 8 backend files.
- `vendor/bin/phpstan analyse --memory-limit=512M` reported 288 errors. Examples included undefined properties in `RazorpaySettings` and `ListingPurchaseResource`, an always-true listing status comparison, and imprecise model/form types in company-setup submission handling.

These checks do not establish a performance defect, but the failures lower confidence in type assumptions and make regressions harder to detect. Some findings may be framework dynamic-property false positives; each should be triaged against real model/accessor behavior rather than suppressed wholesale.

**Recommendation:** Establish a clean baseline for Pint and PHPStan, fix genuine type/model issues, and add narrowly scoped framework typing where justified. Avoid broad ignores or unrelated mass-formatting.

### P2 — Measure production web assets and Web Vitals

The checkout development browser capture transferred about 1.07 MB, with the largest files belonging to Next.js development tooling and React development chunks. This is not a production bundle measurement. No production build or Lighthouse/Web Vitals run was performed.

**Recommendation:** Build and serve the production web app in an isolated environment, then measure each critical route at desktop and mobile viewports. Record LCP, INP, CLS, JS/CSS transfer and parse costs, image sizes, and API wait time. Compare anonymous and authenticated flows, especially buy listings, checkout, and chat.

### P2 — Profile Flutter on actual target devices

Flutter analysis and widget tests pass, but there was no Android/iOS device or emulator available. Desktop/web Flutter targets do not substitute for mobile profile-mode startup, scrolling, image decoding, or network measurements.

**Recommendation:** Profile on a representative low/mid-range Android device and an iOS device before release. Capture cold/warm startup, frame build/raster times, memory, image cache behavior, and network retry behavior for listing and chat flows.

## Validation performed

| Check | Result |
| --- | --- |
| Web `npm run typecheck` after changes | Passed. |
| Web `npm run lint` after changes | Passed. |
| Targeted `git diff --check` on optimization files | Passed. |
| Whole-worktree `git diff --check` | Reported pre-existing trailing whitespace at `.gitignore:22`; `.gitignore` was not changed in this optimization pass. |
| Web mocked OTP request/verification browser checks | Passed: OTP navigation succeeded; no extra `/auth/me` request after requesting or verifying OTP. |
| Web listing-query cancellation smoke check | Obsolete `keyword=slow` request was observed aborting after filter change; route-mock interception was not deterministic. |
| Backend `php artisan test` (baseline, before web-only changes) | Passed: 42 tests, 370 assertions. |
| Mobile `flutter analyze` (baseline, before web-only changes) | Passed: no issues found. |
| Mobile `flutter test` (baseline, before web-only changes) | Passed: all tests passed (19 test progress count). |
| Backend `vendor/bin/pint --test` | Failed: 8 files require formatting. No files were modified by the check. |
| Backend `vendor/bin/phpstan analyse --memory-limit=512M` | Failed: 288 reported errors. |
| Backend route/migration inventory | Read-only checks; 52 API v1 routes and 19 migrations in `Ran` state. |
| Local PostgreSQL/Redis listeners | Both reachable. |

## Scope, limitations, and readiness

A targeted source review covered the principal web query consumers, selected mobile auth/network paths, Laravel listing/chat/payment/reference/media paths, relevant migration indexes, and runtime cache/queue/filesystem settings. This is not a line-by-line audit of every controller, admin resource, widget, workflow, or API authorization boundary. The local database is too small to validate scale-sensitive query behavior.

No production build, controlled Lighthouse/Web Vitals run, representative-data `EXPLAIN (ANALYZE, BUFFERS)` review, 100/500/1,000-user load test, or physical-device profile was performed. These require an isolated production-like setup, representative non-production data, target devices, and external integration credentials. No production data or database structures were changed.

**Production readiness:** not established. The local tests and safe web changes do not demonstrate the requested performance targets, concurrency capacity, or production reliability. Before release, verify Redis/queue/S3 deployment settings; wire and test Firebase only if push notifications are an intended feature; run authenticated buyer/seller/admin workflows in staging; profile representative API queries and assets; and collect controlled web/mobile/load-test metrics. Do not change chat pagination/polling, database indexes, cache visibility, or production drivers until compatibility and data-specific evidence are available.
