# Design Tokens

## Colours (CSS variables on :root; no other colours)
| Variable | Value | Use |
|----------|-------|-----|
| --primary | #8B4513 | nav, footer, buttons, headings accents |
| --secondary | #FFF8DC | page background, soft card tint |
| --text | #2C2C2C | body text |
| --white | #FFFFFF | text on primary, cards |
Hover on buttons: `filter: brightness(...)` only.
Contrast (white on primary, primary on secondary) is expected to pass AA but must be verified by measurement in S4.

## Typography
- Body: system font stack (`system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`)
- Headings: `Georgia, "Times New Roman", serif`
- No external fonts.

## Shape and spacing
- Card radius ~12px, soft shadow, container max-width ~1200px, consistent spacing scale (e.g. 0.5, 1, 1.5, 2, 3 rem).
- Focus: clear 2–3px outline on every interactive element.

## Breakpoints (mobile-first)
| Name | Min width | Behaviour |
|------|-----------|-----------|
| Mobile | default | 1 column, hamburger nav |
| Tablet | 768px | inline nav, Menu 2 columns, Gallery 2 columns |
| Desktop | 1024px | Menu 3 columns, Gallery 3 columns, Team 3 across |

## CSS section order (style.css)
Variables, Reset/Base, Typography, Container, Navigation, Buttons, Hero, Feature cards, About/Team, Menu grid, Gallery grid, Contact form, Contact info and map, Footer, Media queries, Accessibility and reduced-motion.

## Motion
Transitions and hover scale are disabled under `prefers-reduced-motion: reduce`.
