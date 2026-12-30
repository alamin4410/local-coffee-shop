import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exitCode = 1;
  }
}

const requiredPaths = [
  ".github/workflows/ci.yml",
  "apps/api/worker.js",
  "apps/web/index.html",
  "apps/web/about.html",
  "apps/web/menu.html",
  "apps/web/gallery.html",
  "apps/web/contact.html",
  "apps/web/admin.html",
  "apps/web/script.js",
  "apps/web/admin.js",
  "apps/web/style.css",
  "apps/web/_headers",
  "apps/web/robots.txt",
  "apps/web/sitemap.xml",
  "database/schema.sql",
  "docs/Local_Coffee_Shop_Client_Manual.pdf",
  "docs/Local_Coffee_Shop_Presentation_Architecture.pdf",
  "tests/smoke.test.mjs",
  "scripts/verify_repo.mjs",
  ".env.example",
  ".gitignore",
  "package.json",
  "wrangler.jsonc",
  "README.md"
];

for (const rel of requiredPaths) {
  assert(existsSync(path.join(root, rel)), `Missing required project file: ${rel}`);
}

const wrangler = JSON.parse(readFileSync(path.join(root, "wrangler.jsonc"), "utf8"));
assert(wrangler.main === "apps/api/worker.js", `wrangler.jsonc main must be apps/api/worker.js (got ${wrangler.main})`);
assert(
  wrangler.assets?.directory === "./apps/web",
  `wrangler.jsonc assets.directory must be ./apps/web (got ${wrangler.assets?.directory})`
);

for (const jsFile of ["apps/api/worker.js", "apps/web/script.js", "apps/web/admin.js", "tests/smoke.test.mjs"]) {
  execFileSync(process.execPath, ["--check", path.join(root, jsFile)], { stdio: "inherit" });
}

for (const htmlRel of [
  "apps/web/index.html",
  "apps/web/about.html",
  "apps/web/menu.html",
  "apps/web/gallery.html",
  "apps/web/contact.html"
]) {
  const html = readFileSync(path.join(root, htmlRel), "utf8");
  assert(html.includes("<title>"), `${htmlRel} missing <title>`);
  assert(html.includes('name="description"'), `${htmlRel} missing meta description`);
  assert(html.includes('property="og:image"'), `${htmlRel} missing og:image`);
  assert(html.includes('rel="icon"'), `${htmlRel} missing favicon`);
}

const adminHtml = readFileSync(path.join(root, "apps/web/admin.html"), "utf8");
assert(adminHtml.includes("noindex"), "apps/web/admin.html must set noindex meta tag");

const envExample = readFileSync(path.join(root, ".env.example"), "utf8");
assert(
  /^ADMIN_PASSWORD=\s*$/m.test(envExample),
  ".env.example must keep ADMIN_PASSWORD blank without secrets"
);

if (!process.exitCode) {
  console.log("PASS: Repository architecture, syntax, SEO, and safety checks succeeded.");
}
