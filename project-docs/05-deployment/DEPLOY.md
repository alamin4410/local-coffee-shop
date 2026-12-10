# Deployment: GitHub and Cloudflare

Done by the OWNER. The agent never pushes or touches Cloudflare. The agent may refine this file in S5.

## A. GitHub
1. Create a new **private** repository (account/organisation to be decided by the owner).
2. Do not add a LICENSE yet. Ownership and licence are agreed with the client first.
3. Branches: one branch per stage (for example `stage-2-foundation`), pull request into `main`.
4. Commit messages: `feat: add menu page`, `fix: correct nav highlight`, `docs: update QA report`.
5. Push the repository. At handover, tag `v1.0.0`.
6. At handover: add the client as a collaborator or transfer ownership.

## B. Cloudflare (static hosting)
Cloudflare's current default path for static sites (Pages or Workers static assets) changes over time. Check the dashboard and Cloudflare's own documentation before starting.
1. Connect the GitHub repository.
2. Build command: none (leave empty).
3. Output / assets directory: `coffee-shop-website`.
4. Deploy. You get a preview URL (for example `*.pages.dev`).
5. Share only the preview URL until the go-live blockers are clear.
6. Connect the real domain only after `06-handover/GO_LIVE_CHECKLIST.md` is clear.

## C. After deployment (S5 checks, by the owner)
- Every page opens from the preview URL.
- Navigation, images, map, social links work.
- Test on a real phone.
- Record the preview URL and date in STATUS.md evidence.
