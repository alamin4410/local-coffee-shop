# Project Plan (Stage S1)

## 1. Requirements Checklist (from BRIEF.md & CONTENT_SPEC.md)
- [ ] Exactly 7 files in `coffee-shop-website/`: `index.html`, `about.html`, `menu.html`, `gallery.html`, `contact.html`, `style.css`, `script.js`
- [ ] Colour Option A (`#8B4513` primary, `#FFF8DC` secondary, `#2C2C2C` text, `#FFFFFF` white)
- [ ] Shared navigation bar on all 5 pages: text logo "Local Coffee Shop", links (Home, About, Menu, Gallery, Contact), current page highlighted (`aria-current="page"`), dark brown background, white text
- [ ] Shared footer on all 5 pages: `© 2026 Local Coffee Shop. All rights reserved.`, working Facebook/Instagram/Twitter links
- [ ] `index.html`: Hero (`Welcome to Local Coffee Shop`, description, `View Our Menu` button -> `menu.html`), 3 highlight cards (Fresh Coffee, Homemade Pastries, Cozy Atmosphere), Operating Hours (`Monday–Friday: 7am–8pm`, `Saturday–Sunday: 8am–6pm`)
- [ ] `about.html`: Our Story, Our Mission (quality ingredients, community), 3 Team Member cards in a CSS Grid row (`Jane Smith – Head Barista`, `John Doe – Master Baker`, `Sarah Johnson – Manager`) with 150x150 circular avatars
- [ ] `menu.html`: `☕ Drinks` (6 items) and `🥐 Pastries` (6 items) — exact names, prices, descriptions; 1 / 2 / 3 columns (mobile / tablet / desktop)
- [ ] `gallery.html`: 6 square Unsplash images (`aspect-ratio: 1/1`), hover scale effect, 1 / 2 / 3 columns, `loading="lazy"` on images 4–6
- [ ] `contact.html`: Form (Name, Email, Subject, Message, Send Message button), Contact Info (Address, Phone `tel:`, Email `mailto:`, Hours), responsive Google Map iframe + fallback link
- [ ] `script.js`: Mobile hamburger menu (`< 768px`, smooth toggle, Escape & link-click close, `aria-expanded`) and contact form alert (`event.preventDefault()`, `"Thank you! Your message has been sent."`, `form.reset()`)
- [ ] Accessibility & SEO: semantic landmarks, one `h1` per page, unique `<title>` & `<meta description>`, Open Graph tags, inline `data:` favicon, visible focus, `prefers-reduced-motion`

## 2. Brief vs Spec Differences
| Topic | `BRIEF.md` | `CONTENT_SPEC.md` | Resolution |
|-------|------------|-------------------|------------|
| Contact Saturday hours | `Mon–Sat 7am–8pm, Sun 8am–6pm` | `Mon–Fri 7am–8pm, Sat–Sun 8am–6pm` | Per **D1**, both pages use `Mon–Fri 7am–8pm, Sat–Sun 8am–6pm` |
| Team member avatars | `https://via.placeholder.com/150` | Inline SVG avatars with initials | Per **D6**, avoids unreliable external placeholder service |
| Pastries gallery image | No URL provided | Agent-chosen Unsplash pastry image | Per **D7**, verified in browser during S3 |

## 3. Assumptions
- Static hosting on Cloudflare; no backend or database.
- Prices are in USD (`$`) as written.
- Contact form is a front-end demo only.

## 4. File Responsibilities (7 Files in `coffee-shop-website/`)
- `index.html`: Home page (hero, highlight cards, operating hours)
- `about.html`: About page (story, mission, 3 team cards)
- `menu.html`: Menu page (Drinks & Pastries, 12 items)
- `gallery.html`: Gallery page (6 square Unsplash images)
- `contact.html`: Contact page (form, shop info, Google Map)
- `style.css`: All styling, tokens, responsive grid/flex, accessibility, reduced-motion
- `script.js`: Hamburger menu (all pages) + contact form alert (`contact.html` only)

## 5. CSS Section Order (`style.css`)
1. Variables (`:root`)
2. Reset / Base
3. Typography
4. Container
5. Navigation
6. Buttons
7. Hero
8. Feature cards
9. About / Team
10. Menu grid
11. Gallery grid
12. Contact form
13. Contact info and map
14. Footer
15. Media queries (`768px`, `1024px`)
16. Accessibility & `prefers-reduced-motion`

## 6. JS Plan (`script.js`)
- Wrap in `DOMContentLoaded`; null-check every DOM query.
- Feature 1: Toggle `.open` on `#nav-links`, update `aria-expanded`, close on link click or `Escape`.
- Feature 2: Attach `submit` listener to `#contact-form` if present; `event.preventDefault()`, `alert("Thank you! Your message has been sent.")`, `form.reset()`.

## 7. Test Plan Summary
Full test matrix, widths (`360px`, `768px`, `1280px`), statuses (`Tested-Passed` / `Tested-Failed` / `Not tested` / `Unresolved`), and Lighthouse targets are defined in [04-qa/TEST_PLAN.md](04-qa/TEST_PLAN.md).
