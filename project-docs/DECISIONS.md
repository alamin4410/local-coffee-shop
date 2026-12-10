# Decisions, Assumptions and Risks

The client allowed the team to resolve inconsistencies in the brief. Every decision below is recorded with its reason so it can be explained or reversed. Status "Proposed" means the owner confirms it when approving S0.

## Decisions
| #   | Topic | Decision | Reason | Status |
|-----|-------|----------|--------|--------|
| D1  | Saturday hours | Both Home and Contact show: Monday-Friday 7am-8pm, Saturday-Sunday 8am-6pm. Contact is written as "Mon-Fri 7am-8pm, Sat-Sun 8am-6pm". | The brief contradicts itself (Home: Sat 8am-6pm, Contact: Sat 7am-8pm). Showing the shorter hours never sends a customer to a closed shop. Easy to change later. This is the one place where client text is changed on purpose. | Proposed |
| D2  | Colour option | Option A: Primary #8B4513, Secondary #FFF8DC, Text #2C2C2C, plus white | The brief asks to choose one; it also wants a dark brown nav, which matches A | Proposed |
| D3  | Nav and footer colour | Primary #8B4513 background, white text | Brief allows only 3 colours; no extra shade invented | Proposed |
| D4  | Logo | Text logo "Local Coffee Shop" | No logo image was supplied | Proposed |
| D5  | Icons | Emoji: coffee, croissant, heart | Icon libraries are forbidden | Decided |
| D6  | Team photos | Inline SVG avatars with initials, circular, 150x150 | Live site should not depend on via.placeholder.com, which can be unreliable. Owner can switch back to the brief's URL | Proposed |
| D7  | Pastries photo | Agent chooses one Unsplash pastry image, verifies it loads, reports the URL; owner approves | Brief has no URL for it | Proposed |
| D8  | Social links | facebook.com, instagram.com, twitter.com home pages, opening in a new tab | No profile URLs given; links must work | Proposed |
| D9  | Hero, Story, Mission text | Short generic text, no dates, names or places | Client gave no wording; client approval needed | Proposed |
| D10 | Fonts | System font stack; Georgia, serif for headings | No external dependency | Decided |
| D11 | Address, phone, email | Kept exactly as given | Look like sample data; flagged as go-live blocker | Decided |
| D12 | Favicon | Inline data: link in each HTML head | Keeps the 7-file rule | Decided |
| D13 | Open Graph tags | Included in each page head | Nicer link previews, no extra files | Decided |
| D14 | Lighthouse targets | Accessibility >= 90, SEO >= 90, Best Practices >= 90, Performance >= 85 | Reasonable for a small static site. Owner can change the numbers | Proposed |
| D15 | Git workflow | One branch per stage, pull request into main, tag v1.0.0 at handover. Repo private. No LICENSE until ownership is agreed with the client | Client project | Decided |
| D16 | Roles | Agent builds and proposes; owner approves stages and pushes; client gives final sign-off | Keeps control with humans | Decided |

## Assumptions
- The original brief is the source of truth for content (BRIEF.md).
- The site is opened from a normal web host (Cloudflare); no server code is needed.
- Prices are shown in US dollars exactly as written.

## Risks
| Risk | Prevention |
|------|------------|
| Unsplash or placeholder links break | Verify loading, keep alt text and a fallback background colour, report |
| Agent skips a stage | STATUS.md rules, only owner sets Completed, one commit per stage |
| Sample contact data goes live | Go-live blocker list (06-handover/GO_LIVE_CHECKLIST.md) |
| Contact form looks like it sends messages but does not | Documented limitation and go-live blocker |
| Client changes requirements later | CHANGE_LOG.md decides which stage reopens |
| Testing only in Chrome | Owner tests Firefox, Safari, Edge and a real phone |
