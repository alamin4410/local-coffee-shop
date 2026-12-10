# Stage Prompts (copy one at a time into Antigravity)

Give the next prompt only after you have set the previous stage to "Completed" in STATUS.md (with your name and the date).
Each prompt starts with the same reminder, so the agent reloads its rules.

---
## S0 – Kickoff and verification
```
Read AGENT_RULES.md and project-docs/STATUS.md.
Stage S0 – Decisions & setup. The files were prepared for you. Your job:
1. Verify that every file and folder listed in README.md and project-docs/00-START-HERE.md exists, and that coffee-shop-website/ is empty. Report anything missing or inconsistent.
2. Check DECISIONS.md, CONTENT_SPEC.md and DEFINITION_OF_DONE.md against each other and list any contradiction.
3. If project-docs/01-requirements/BRIEF.md still says "(not yet pasted)", ask me to paste the original client brief and save it word for word. Do not write it yourself.
4. Run git init (if needed), commit everything with the message "chore: project structure and decisions".
5. Add the commit id to the Evidence column of S0 in STATUS.md, keep the status "Ready for review", add a Log line, and STOP. Do not start S1.
```

## S1 – Plan and architecture
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S1 – Plan & architecture. Do:
1. Create project-docs/PLAN.md with: a requirements checklist (one line per requirement from BRIEF.md and CONTENT_SPEC.md), assumptions, the responsibility of each of the 7 site files, CSS section order, JS plan, and the test plan summary (link to 04-qa/TEST_PLAN.md).
2. Compare BRIEF.md with CONTENT_SPEC.md line by line and list every mismatch in PLAN.md under "Brief vs spec differences". Do not fix them silently.
3. Review 02-architecture/FLOW.md; improve it only if something is wrong, and say what you changed.
4. Update 00-START-HERE.md only if it became inaccurate.
5. Write NO website code.
6. Commit ("docs: add project plan"), set S1 to "Ready for review" with evidence, add a Log line, and STOP.
```

## S2 – Foundation
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S2 – Foundation build. Using CONTENT_SPEC.md and DESIGN_TOKENS.md, build in coffee-shop-website/: style.css (variables, base, typography, container, navigation, buttons, hero, cards, footer, accessibility and reduced-motion; leave page-specific sections for S3), script.js (hamburger menu only, null-safe, no inline JS) and index.html (including nav, footer, inline favicon, Open Graph tags).
Open index.html in the browser at 360px and 1280px. Test: menu open, close, Escape, link click; no console error; no horizontal scroll. Record every test with a status.
Commit ("feat: foundation and home page"), set S2 to "Ready for review" with evidence, add a Log line, and STOP.
```

## S3 – All pages
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S3 – Pages. Build about.html, menu.html, gallery.html, contact.html exactly per CONTENT_SPEC.md, add the page-specific CSS sections, and add the contact-form feature to script.js.
Pastries image: choose one Unsplash image that clearly shows pastries, confirm it loads in the browser, and report its URL.
Verify: exactly 12 menu items, 3 team cards, 6 gallery images all loaded, exact alert text, no page reload, nav highlight on every page. Compare all visible text against BRIEF.md and CONTENT_SPEC.md and list mismatches.
Commit ("feat: add remaining pages"), set S3 to "Ready for review" with evidence, add a Log line, and STOP.
```

## S4 – QA
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S4 – QA & fixes. Execute project-docs/04-qa/TEST_PLAN.md completely. Use statuses Tested-Passed / Tested-Failed / Not tested / Unresolved. Firefox, Safari and Edge are "Not tested". Fix bugs and re-test (regression). Run Lighthouse if you can; if not, say "Not tested".
Write project-docs/04-qa/QA_REPORT.md, fill project-docs/CLAIMS_CHECK.md (Verified only with real evidence), and save screenshots/notes in project-docs/04-qa/evidence/.
Commit ("test: QA report and fixes"), set S4 to "Ready for review" with evidence, add a Log line, and STOP.
```

## S5 – Deployment preparation
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S5 – GitHub & Cloudflare. Review project-docs/05-deployment/DEPLOY.md and make it precise for this repository. Check the repository is clean (.gitignore, no stray files, coffee-shop-website/ has exactly 7 files). Do NOT push and do NOT touch Cloudflare; I will do both. Prepare a short checklist of what I should verify on the Cloudflare preview URL.
Commit ("docs: deployment guide"), set S5 to "Ready for review", add a Log line, and STOP.
```

## S6 – Handover
```
Read AGENT_RULES.md and project-docs/STATUS.md first and follow the session start routine.
Stage S6 – Handover. Write project-docs/06-handover/HOW_TO_USE.md for the client in plain language: which file and which line to change for menu prices and items, opening hours, phone, email, address, social links, gallery images and team members. Finalise the "Known limitations" section of README.md from the real QA results. Review GO_LIVE_CHECKLIST.md and update it. Update 00-START-HERE.md so it matches the final project.
Commit ("docs: handover guide"), set S6 to "Ready for review", add a Log line, and STOP.
```
