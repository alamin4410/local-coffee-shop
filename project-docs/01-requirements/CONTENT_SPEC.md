# Content Specification (working copy built from the brief)

If this file and BRIEF.md disagree, BRIEF.md wins for content. Report the difference.

## Shared navigation (every page, identical)
Text logo "Local Coffee Shop" (links to index.html). Links: Home (index.html), About (about.html), Menu (menu.html), Gallery (gallery.html), Contact (contact.html). Current page: highlighted and aria-current="page".
Under 768px: hamburger button (aria-label, aria-expanded, aria-controls) toggles the links with a smooth transition. At 768px and above: links inline, button hidden.

## Shared footer (every page, identical)
"© 2026 Local Coffee Shop. All rights reserved."
Links (temporary platform links, new tab, rel="noopener noreferrer", aria-label):
- Facebook https://www.facebook.com
- Instagram https://www.instagram.com
- Twitter https://twitter.com

## index.html
- h1: Welcome to Local Coffee Shop
- Short welcoming paragraph about fresh coffee, pastries and a cozy atmosphere (generic, no invented facts)
- Button "View Our Menu" -> menu.html
- Three cards: Fresh Coffee (coffee emoji), Homemade Pastries (croissant emoji), Cozy Atmosphere (heart emoji)
- Operating Hours, exactly:
  - Monday–Friday: 7am–8pm
  - Saturday–Sunday: 8am–6pm

## about.html
- "Our Story": short generic paragraph, no dates, names or places
- "Our Mission": commitment to quality ingredients; focus on community
- "Team Members": 3 cards in a row (CSS Grid), circular avatars 150x150
  - Jane Smith – Head Barista
  - John Doe – Master Baker
  - Sarah Johnson – Manager
- Avatars: inline SVG with initials (decision D6). The brief's placeholder URL was https://via.placeholder.com/150.

## menu.html (exactly 12 items; name, price, description; do not alter)
Headings: "☕ Drinks" and "🥐 Pastries"

Drinks
| Name | Price | Description |
|------|-------|-------------|
| Espresso | $3.50 | Rich and bold |
| Latte | $4.50 | Smooth with steamed milk |
| Cappuccino | $4.00 | Perfect foam balance |
| Hot Chocolate | $4.00 | Rich and creamy |
| Iced Coffee | $3.50 | Refreshing cold brew |
| Chai Latte | $4.50 | Spiced tea blend |

Pastries
| Name | Price | Description |
|------|-------|-------------|
| Croissant | $3.00 | Flaky and buttery |
| Blueberry Muffin | $3.50 | Bursting with berries |
| Cinnamon Roll | $4.00 | Sweet and gooey |
| Chocolate Chip Cookie | $2.50 | Classic favorite |
| Scone | $3.00 | Perfect with tea |
| Danish Pastry | $3.50 | Fruity and sweet |

Layout: 1 column mobile, 2 tablet, 3 desktop.

## gallery.html (exactly 6 images)
Append `?w=800&auto=format&fit=crop&q=80` to every Unsplash URL (size optimisation only).
1. Coffee Cup: https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb
2. Coffee Shop: https://images.unsplash.com/photo-1495474472287-4d71bcdd2085
3. Pastries: agent chooses one Unsplash image that clearly shows pastries, verifies it loads, reports the URL (decision D7)
4. Coffee Beans: https://images.unsplash.com/photo-1498804103079-a6351b050096
5. Coffee Shop Interior: https://images.unsplash.com/photo-1447933601403-0c6688de566e
6. Latte Art: https://images.unsplash.com/photo-1509042239860-f550ce710b93

Layout: 3 columns desktop, 2 tablet, 1 mobile. Square images (aspect-ratio 1/1, object-fit cover), slight scale on hover, meaningful alt text, width and height attributes, loading="lazy" on images 4–6 only.

## contact.html
- h1 "Contact Us"
- Form (front-end demo only), every field with `<label for>`, `name`, `required`:
  - Name (text, autocomplete=name), Email (email, autocomplete=email), Subject (text), Message (textarea rows=6)
  - Submit button "Send Message", Primary colour background, white text, visible focus
- Contact information, exactly:
  - Address: 123 Coffee Street, City, State 12345
  - Phone: (555) 123-4567, link href="tel:5551234567"
  - Email: hello@localcoffeeshop.com, link href="mailto:hello@localcoffeeshop.com"
  - Hours: Mon–Fri 7am–8pm, Sat–Sun 8am–6pm (decision D1; the brief says "Mon–Sat 7am–8pm, Sun 8am–6pm")
- Google Map: responsive iframe (width 100%, height ~350px, border 0, loading="lazy", title "Map showing the location of Local Coffee Shop"), src `https://www.google.com/maps?q=123+Coffee+Street,+City,+State+12345&output=embed`
- Below the map, text link "Open in Google Maps" to `https://www.google.com/maps/search/?api=1&query=123+Coffee+Street,+City,+State+12345` (new tab, rel="noopener noreferrer")
- Do not invent coordinates. Report honestly what the map shows (the address looks like sample data).
- Layout: mobile = form, info, map stacked; 768px+ = form and info side by side, map full width below.
- Do not claim on the page that messages are really sent or stored.

## script.js (only two features, no inline JS, null checks)
1. Hamburger menu on all pages: toggle, update aria-expanded, close on link click and on Escape.
2. Contact form only (listener attached only if the form exists): on valid submit call `event.preventDefault()`, `alert("Thank you! Your message has been sent.")`, then `form.reset()`.

## SEO and accessibility basics
Semantic header/nav/main/footer, one h1 per page, logical headings, lang="en", viewport meta, unique title and meta description per page, Open Graph tags, inline data: favicon, alt text on all images, visible keyboard focus, sufficient contrast, prefers-reduced-motion respected.
