# Anonymous visitor statistics

## Live analytics (supersedes the original rollout notes below)

The management origin https://kepumanagement.apc-science.cn can only read
GET /api/admin/analytics with the existing site owner's authenticated session.
No token goes in the HTML. Sign in on the main site in the same browser.
Days are Beijing calendar days (1, 7, 30); yesterday=1 ends at midnight;
mode=all or bot overrides the default unflagged view. Optional topic filters
the breakdown, not the site-wide ranking. Legacy counts remain inclusive.

Visit events retain keyed browser and receipt hashes, topic, time, classified
device, coarse offline IP region, referring hostname or allowlisted share tag,
bot reason and optional progress. Events older than 65 days are purged on new
visits. Backups and pre-existing security logs have independent retention.
No full URL, keyword, raw UA, IP or account ID is written to traffic.
Use utm_source=qqgroup or utm_source=wechat for channel links.
Unattributed traffic is not evidence of a direct visit. JS-only telemetry
cannot detect non-executing crawlers. Signs of automation are not proof.
Install pinned offline geolocation data with npm ci --ignore-scripts.

## Original counter rollout (historical)

The site now uses the Shanghai API independently of the disabled community UI.
`Caddyfile.images-only` allows only `/api/health` and `/api/visits`; it must remain
the deployed configuration until accounts/comments are separately approved.

- `POST /api/visits`: JSON `topic`, UUIDv4 `visitorId`, UUIDv4 `viewId`; requires an
  allowed Origin and `X-Community-Request: 1`. Limited to 60 writes/minute/IP.
- `GET /api/visits?topic=/`: reads aggregates without incrementing them.
- Responses include `siteVisitors`, `siteViews`, `pageViews`, and `startedAt`.
  `startedAt` is null until the first valid POST and remains stable thereafter.
- Visitors are anonymous browser installations, not registered users or people.
  A random ID in localStorage is HMAC-hashed by the API. Clearing storage, changing
  browsers, or disabling storage can increase the count. Counts are approximate;
  an automated client can still create IDs. They are not suitable for billing.
- No raw IP, referrer, email, or visitor/page history is stored by the statistics
  tables. Per-page aggregates use the existing article allowlist; non-article
  pages contribute to the `/` bucket. Chinese/English translations share a topic.
  Retry receipts contain hashes only and expire after 24 hours. The existing
  short-lived request limiter also uses HMAC hashes.
- All totals start fresh; no unknown Busuanzi totals are imported. The public UI
  shows the start date in Beijing time, and explains the browser-based definition.
- The tables live in the existing SQLite database and are covered by its backup.
  Schema creation is additive. Never reset the database to restart the service.
- Localhost, preview hosts and copied sites do not submit visits. A normal refresh
  adds a page view; loading the script twice in the same document does not. If the
  API fails, the UI says unavailable rather than displaying zero or blocking pages.

Validate with `npm test --prefix services/community` and
`node --test tests/test_visitor_count.js`. Before releasing the frontend, deploy
the backend and the restricted Caddy configuration, verify health and read-only
statistics over HTTPS, and ensure `/api/session` still returns 503.
