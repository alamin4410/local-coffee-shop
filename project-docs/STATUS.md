# Project Status

**Rule:** Work only on the first stage that is not "Completed". Never start a later stage. Only the human owner may set a stage to "Completed".

Allowed statuses: Not started, In progress, Ready for review, Completed, Blocked, Reopened.

| #  | Stage                    | Status           | Evidence                                                                 | Approved by | Date |
|----|--------------------------|------------------|--------------------------------------------------------------------------|-------------|------|
| S0 | Decisions & setup        | Ready for review | AGENT_RULES.md, DECISIONS.md, DEFINITION_OF_DONE.md, CHANGE_LOG.md, folder structure, git commit (agent adds after init) | -           | -    |
| S1 | Plan & architecture      | Not started      | -                                                                        | -           | -    |
| S2 | Foundation build         | Not started      | -                                                                        | -           | -    |
| S3 | All pages                | Not started      | -                                                                        | -           | -    |
| S4 | QA & fixes               | Not started      | -                                                                        | -           | -    |
| S5 | GitHub & Cloudflare      | Not started      | -                                                                        | -           | -    |
| S6 | Live check & handover    | Not started      | -                                                                        | -           | -    |

## Exit criteria (summary; full detail in DEFINITION_OF_DONE.md)
- S0: owner has read and approved all decisions; BRIEF.md contains the original client brief word for word.
- S1: PLAN.md has no missing brief item; owner approved.
- S2: style.css, script.js (menu) and index.html work on desktop and mobile; no console errors; owner checked.
- S3: 12 menu items, 6 gallery images loading, 3 team cards, exact form alert; owner compared text with the brief.
- S4: no Critical bug open; QA_REPORT.md, CLAIMS_CHECK.md and evidence saved.
- S5: owner pushed to GitHub; Cloudflare preview URL shows every page working.
- S6: go-live blockers listed and handed over; client written sign-off.

## Log
- 2026-12-10 S0: files prepared by the project owner's assistant. Waiting for the agent to verify the structure, make the first commit, and for the owner's approval.
