# Local Coffee Shop Website

A 5-page static website (Home, About, Menu, Gallery, Contact) for a local coffee shop and bakery.
Built with HTML5, CSS3 and vanilla JavaScript only. No frameworks, no build step, no backend.

## Run it
Open `coffee-shop-website/index.html` in a browser. Nothing to install.

## Repository layout
```
coffee-shop-website/   the deliverable: exactly 7 files
project-docs/          plans, decisions, QA, deployment, handover (not part of the site)
AGENT_RULES.md         permanent rules for the AI agent
```
New here? Read `project-docs/00-START-HERE.md` first (one page).

## Project status
See `project-docs/STATUS.md`.

## Known limitations (finalised in S6)
- The contact form is a front-end demo only. It shows `"Thank you! Your message has been sent."` and resets, but does NOT send or store messages.
- Address (`123 Coffee Street, City, State 12345`), phone (`(555) 123-4567`), and email (`hello@localcoffeeshop.com`) are sample data and must be replaced before going live.
- Social media links point to the platforms' home pages until real profile URLs are provided.
- Browser testing by the agent verified `index.html` in Chrome (`360px` and `1280px`); multi-page Chrome QA (`about.html`, `menu.html`, `gallery.html`, `contact.html`), Lighthouse, and Firefox/Safari/Edge remain `Not tested` and must be checked by the owner.
- Hero, Our Story, and Our Mission texts were written by the project team and need client approval.
