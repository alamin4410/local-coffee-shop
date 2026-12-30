# Local Coffee Shop

Full-stack website and role-based Admin CMS for **Local Coffee Shop**, built with HTML5, CSS3, vanilla JavaScript, Cloudflare Workers (`apps/api/worker.js`), and Cloudflare D1 SQLite (`database/schema.sql`).

- **Live Website:** https://local-coffee-shop.livebd.workers.dev
- **Admin Dashboard:** https://local-coffee-shop.livebd.workers.dev/admin

## Repository Architecture

```text
local-coffee-shop/
├── .github/workflows/ci.yml   # Automated structure, syntax, test, and Wrangler dry-run CI
├── apps/
│   ├── web/                   # Public pages, Admin SPA, local assets, _headers, robots.txt, sitemap.xml
│   └── api/                   # Cloudflare Worker REST API, PBKDF2 auth, RBAC, and D1 rate limiting
├── database/                  # D1 SQLite schema & idempotent starter seed data (schema.sql)
├── docs/                      # Client Manual PDF & Presentation/Architecture PDF
├── tests/                     # Automated Worker & security smoke tests
├── scripts/                   # Repository architecture, syntax, SEO, and safety verifier
├── .env.example               # Blank environment variable template (no secrets)
├── .gitignore                 # Excludes .env, .dev.vars, node_modules, .wrangler, keys
├── package.json               # Project automation scripts
├── wrangler.jsonc             # Cloudflare Worker & D1 configuration
└── README.md                  # Project overview and operations guide
```

## Features
- **Public Pages:** Landing (`/`), About (`/about`), Menu (`/menu`), Gallery (`/gallery`), and Contact (`/contact`) with strict CSP headers (`_headers`), local fonts/images (`apps/web/assets/`), live open/closed hours, menu category filters, gallery lightbox, reviews carousel, contact form, review submission, Morning Club newsletter, OpenGraph preview tags, `robots.txt`, and `sitemap.xml`.
- **Bot & Brute-Force Protection:** D1-backed IP rate limiting (`rate_limits`), honeypot & minimum fill-time checks (`_elapsed_ms`), duplicate cooldown, and 5-strike login lockout (`429` + `Retry-After`).
- **Admin CMS & Multi-User RBAC (`/admin`):**
  - `owner`: Full business/hero/section visibility settings (`brand_name`, `currency`, `show_*`), staff/role accounts (`admin_users`), audit logs (`audit_logs`), team deletion, and all CMS tools.
  - `manager`: Menu categories, menu items, highlights, gallery photos, team add/edit/reorder, hours/contact details, and moderation.
  - `staff`: Review moderation (`approved`/`pending`), contact message read/unread toggles, and subscriber view.
  - Self-service password update (`/api/admin/me/password`) with cross-session revocation.

## Local Development

```powershell
# Apply database schema locally
npm run db:migrate:local

# Run repository checks and smoke tests
npm run check
npm test

# Run Worker + static assets locally (LAN-accessible)
npx wrangler dev --port 8788 --ip 0.0.0.0 --var ADMIN_PASSWORD:admin123
```

## Production Deployment

```powershell
# 1. Set production Owner bootstrap password (interactive, never commit secrets)
npx wrangler secret put ADMIN_PASSWORD

# 2. Apply schema to production D1
npm run db:migrate:remote

# 3. Deploy Worker and static assets
npm run deploy
```

## Handover Documentation
- [Client Manual PDF](docs/Local_Coffee_Shop_Client_Manual.pdf) — Step-by-step non-technical guide for managing content, menu, staff roles, and reviews.
- [Presentation & Architecture PDF](docs/Local_Coffee_Shop_Presentation_Architecture.pdf) — System architecture, tech stack, security model, demo flow, and client Q&A.
