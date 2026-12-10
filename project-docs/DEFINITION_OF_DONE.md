# Definition of Done

A stage can be set to "Ready for review" only when its checks below are met and evidence is recorded. Only the owner sets "Completed".

## Global (applies to every stage)
- No invented facts. Client text matches BRIEF.md / CONTENT_SPEC.md (except decision D1).
- Exactly 7 files in coffee-shop-website/.
- One git commit for the stage with a clear message.
- STATUS.md updated (status, evidence, log).

## Site quality (checked in S2, S3 and S4)
- Zero console errors on every page.
- No broken links, no broken images.
- No horizontal scroll at 360, 768 and 1280px (also 390, 430, 820, 1024, 1440 if time allows).
- Column counts: Menu and Gallery 1 / 2 / 3 (mobile / tablet / desktop); Team and feature cards stack on mobile.
- Navigation identical on all pages; current page highlighted with aria-current="page".
- Hamburger menu: opens, closes, closes on Escape and on link click; aria-expanded updates.
- Exactly 12 menu items, 3 team cards, 6 gallery images (all loaded).
- Contact form: all fields have labels; browser validation works; success alert text is exactly "Thank you! Your message has been sent."; form resets; page does not reload.
- tel:, mailto: and social links work; social links open in a new tab with rel="noopener noreferrer".
- Map iframe shows or its fallback link works; what the map really shows is reported honestly.
- One h1 per page, logical headings, unique title and meta description, lang="en", viewport meta, alt text on images.
- Keyboard-only navigation works and focus is always visible.
- prefers-reduced-motion respected.

## Lighthouse (S4, proposed targets, see D14)
- Accessibility >= 90, SEO >= 90, Best Practices >= 90, Performance >= 85.
- If a score is below target: fix it or explain it in QA_REPORT.md.

## Honest reporting
- Every test item has one status: Tested-Passed / Tested-Failed / Not tested / Unresolved.
- Firefox, Safari, Edge: "Not tested" unless really tested.

## Stage-specific
- S0: decisions written, structure created, original brief saved word for word.
- S1: PLAN.md covers every brief item; flowcharts exist; test plan exists.
- S4: QA_REPORT.md, CLAIMS_CHECK.md and evidence/ complete; no Critical bug open.
- S5: DEPLOY.md written; owner pushed; preview URL works on every page.
- S6: HOW_TO_USE.md and final README limitations written; GO_LIVE_CHECKLIST.md reviewed; client sign-off recorded.
