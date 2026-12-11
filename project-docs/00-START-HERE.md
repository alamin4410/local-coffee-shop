# START HERE (one-page briefing)

## What this is
A 5-page static website for a local coffee shop and bakery: Home, About, Menu, Gallery, Contact. Plain HTML, CSS and JavaScript. It will live on GitHub, be hosted on Cloudflare and be handed to the client.

## How the work flows
```mermaid
flowchart LR
  S0[S0 Decisions & setup] --> S1[S1 Plan & architecture] --> S2[S2 Foundation] --> S3[S3 All pages] --> S4[S4 QA & fixes] --> S5[S5 GitHub & Cloudflare] --> S6[S6 Live check & handover]
```
Rule: a stage starts only after the previous one is "Completed". The agent builds; the owner approves; the client signs off at the end. Tracker: `STATUS.md`.

## Key decisions (details in DECISIONS.md)
- Colour Option A (brown #8B4513, cream #FFF8DC, dark text #2C2C2C, white), text logo, emoji icons.
- Saturday hours made consistent on both pages (client allowed us to resolve inconsistencies).
- Team photos are inline SVG avatars; pastries photo chosen from Unsplash and verified.

## What is in the box
- Exactly 7 site files inside `coffee-shop-website/`.
- 12 menu items, 6 gallery images, 3 team members, a contact form (front-end demo only).

## Known limitations
- Contact form does not send or store messages (front-end demo only).
- Address, phone, and email are sample data (`123 Coffee Street`, `(555) 123-4567`, `hello@localcoffeeshop.com`).
- Social links are temporary platform home-page links.
- `index.html` passed Chrome `360px`/`1280px` checks in S2; multi-page Chrome QA, Lighthouse, and Firefox/Safari/Edge are `Not tested` and require owner verification.

## Before going live (blockers)
See `06-handover/GO_LIVE_CHECKLIST.md`.

## Where things are
| Need | File |
|------|------|
| Current status | STATUS.md |
| Why we decided X | DECISIONS.md |
| When is it "done" | DEFINITION_OF_DONE.md |
| Original client brief | 01-requirements/BRIEF.md |
| Exact content | 01-requirements/CONTENT_SPEC.md |
| Flowcharts | 02-architecture/FLOW.md |
| Colours, fonts, breakpoints | 03-design/DESIGN_TOKENS.md |
| Tests | 04-qa/TEST_PLAN.md |
| Deploy steps | 05-deployment/DEPLOY.md |
