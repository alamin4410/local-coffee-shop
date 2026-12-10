# Test Plan

## Who tests what
| Area | Agent | Owner |
|------|-------|-------|
| Chrome-based browser, widths 360 / 768 / 1280 (plus 390, 430, 820, 1024, 1440 if time allows) | Yes | Spot check |
| Firefox, Safari, Edge | Not tested (mark so) | Yes |
| Real phone (iOS and/or Android) | No | Yes |
| Lighthouse (Chrome DevTools) | Yes if available | Re-run |
| Final look and content comparison with the brief | No | Yes |

## Test matrix (run for every page unless noted)
1. Page loads; zero console errors.
2. No horizontal scroll at each width.
3. Navigation: all five links work; current page highlighted with aria-current="page".
4. Hamburger (under 768px): opens, closes, Escape, link click; aria-expanded changes; hidden at 768px+.
5. Footer: copyright text; three social links open in a new tab.
6. Home: h1, button "View Our Menu" goes to menu.html, 3 cards, hours text exact.
7. About: Story, Mission, 3 team cards with correct names and roles, avatars visible.
8. Menu: exactly 12 items; names, prices, descriptions match CONTENT_SPEC.md; columns 1 / 2 / 3.
9. Gallery: exactly 6 images, all loaded, square, alt text present, lazy loading only on 4–6; columns 1 / 2 / 3.
10. Contact: labels, required fields, validation, exact alert text, form reset, no reload; tel and mailto links; map shows or fallback works; layout stacked on mobile, side by side at 768px+.
11. Keyboard only: tab through every page, focus visible, menu usable.
12. Reduced motion: transitions and hover scale off.
13. Lighthouse: Accessibility, SEO, Best Practices, Performance (targets in DEFINITION_OF_DONE.md).
14. Links and images: none broken.

## Result statuses
Tested-Passed / Tested-Failed / Not tested / Unresolved. Never "Passed" without a real test.

## Evidence
Save screenshots (360, 768, 1280), Lighthouse reports and notes in `04-qa/evidence/`. Reference them in QA_REPORT.md and CLAIMS_CHECK.md.

## Defect severity
- Critical: broken page, wrong or missing client content, broken navigation, JS error. Must be fixed before S4 can complete.
- Major: layout broken at a supported width, accessibility blocker. Fix or explain.
- Minor: cosmetic. List it.
