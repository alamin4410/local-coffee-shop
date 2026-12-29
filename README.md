# Local Coffee Shop

Full-stack website and role-based Admin CMS for **Local Coffee Shop**, built with HTML5, CSS3, vanilla JavaScript, Cloudflare Workers (`src/worker.js`), and Cloudflare D1 SQLite (`schema.sql`).

## Features
- **Public Pages:** Landing page (`/`), About (`/about`), Menu (`/menu`), Gallery (`/gallery`), and Contact (`/contact`) with strict CSP headers (`_headers`), local fonts/images (`coffee-shop-website/assets/`), live open/closed hours status, interactive menu category filters, gallery lightbox, reviews carousel, contact form, review submission, and Morning Club newsletter signup.
- **Bot & Brute-Force Protection:** D1-backed IP rate limiting (`rate_limits`), honeypot & minimum fill-time guards, duplicate cooldown, and 5-strike login lockout (`429` + `Retry-After`).
- **Admin CMS & Multi-User RBAC (`/admin`):**
  - `owner`: Full business/hero/section visibility settings (`brand_name`, `currency`, `show_*`), staff/role accounts (`admin_users`), audit logs (`audit_logs`), team deletion, and all operational CMS tools.
  - `manager`: Dynamic menu categories (`menu_categories`), menu items (`menu_items`), "Why Visit Us" highlights (`highlight_cards`), gallery photos (`gallery_items`), team add/edit/reorder (`team_members`), business info/hours/hero copy, and moderation.
  - `staff`: Review moderation (`approved`/`pending`), contact message read/unread toggles, and subscriber view.
  - Self-service password change (`/api/admin/me/password`) for every signed-in account.

## Local Development

```powershell
# Apply database schema locally
npx wrangler d1 execute local-coffee-shop-db --local --file=schema.sql

# Run Worker + static assets locally (LAN-accessible)
npx wrangler dev --port 8788 --ip 0.0.0.0 --var ADMIN_PASSWORD:admin123
```

- **Public site:** `http://127.0.0.1:8788/`
- **Admin panel:** `http://127.0.0.1:8788/admin` (bootstrap owner login: `owner` with `ADMIN_PASSWORD`)

## Production Notes
- Set a strong production `ADMIN_PASSWORD` secret via Cloudflare (`wrangler secret put ADMIN_PASSWORD`) before first login.
- Apply `schema.sql` to your production D1 database (`npx wrangler d1 execute local-coffee-shop-db --remote --file=schema.sql`).
