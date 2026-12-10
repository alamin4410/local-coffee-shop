# QA Report (Stage S4)

## Environment
- **Chrome-based browser (via DevTools):** `Not tested` in S4 (blocked by `ENOENT: /home/alamin4410/.config/google-chrome/DevToolsActivePort`).
- **S2 Baseline (`index.html` at 360px & 1280px):** `Tested-Passed` (verified in S2).
- **Firefox / Safari / Edge:** `Not tested` (owner to test manually).
- **Lighthouse:** `Not tested` (Chrome DevTools unavailable).

## Test Matrix Results
| # | Test Item | Status | Notes |
|---|-----------|--------|-------|
| 1 | `index.html` load, 0 console errors, 360px & 1280px no horizontal scroll, hamburger menu open/close/Escape/link click | **Tested-Passed** | Verified in Stage S2 (`http://127.0.0.1:8765/index.html`) |
| 2 | `about.html` (Story, Mission, 3 team cards, SVG avatars, `aria-current="page"`) | **Not tested** | Blocked by Chrome `DevToolsActivePort` ENOENT |
| 3 | `menu.html` (12 items, 1/2/3 columns, `aria-current="page"`) | **Not tested** | Blocked by Chrome `DevToolsActivePort` ENOENT |
| 4 | `gallery.html` (6 images loaded, square, lazy loading on 4–6, 1/2/3 columns) | **Not tested** | Blocked by Chrome `DevToolsActivePort` ENOENT |
| 5 | `contact.html` (form validation, alert text, reset, no reload, tel/mailto, map iframe) | **Not tested** | Blocked by Chrome `DevToolsActivePort` ENOENT |
| 6 | Keyboard-only navigation & `prefers-reduced-motion` | **Not tested** | Blocked by Chrome `DevToolsActivePort` ENOENT |
| 7 | Lighthouse (Accessibility, SEO, Best Practices, Performance) | **Not tested** | Chrome DevTools unavailable |
| 8 | Firefox / Safari / Edge & real phone | **Not tested** | Owner manual check required |

## Open / Unresolved
- Full multi-page Chrome QA (`about.html`, `menu.html`, `gallery.html`, `contact.html`, Lighthouse) remains `Not tested` until Chrome remote debugging (`chrome://inspect/#remote-debugging`) is enabled or tested manually by the owner.
