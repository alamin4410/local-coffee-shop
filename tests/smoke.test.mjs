import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../apps/api/worker.js";

function createMockDb(overrides = {}) {
  const statement = (sql) => ({
    bind() {
      return this;
    },
    async first() {
      if (typeof overrides.first === "function") return overrides.first(sql);
      return null;
    },
    async all() {
      if (typeof overrides.all === "function") return overrides.all(sql);
      return { results: [] };
    },
    async run() {
      if (typeof overrides.run === "function") return overrides.run(sql);
      return { success: true, meta: { changes: 0 } };
    }
  });
  return {
    prepare(sql) {
      return statement(sql);
    }
  };
}

function createEnv(db = createMockDb(), extra = {}) {
  return {
    DB: db,
    ASSETS: {
      async fetch() {
        return new Response("<html><title>Test</title></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }
    },
    ...extra
  };
}

test("Static HTML response receives security headers and strict CSP", async () => {
  const res = await worker.fetch(new Request("https://example.workers.dev/"), createEnv());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(res.headers.get("X-Frame-Options"), "DENY");
  const csp = res.headers.get("Content-Security-Policy") || "";
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
});

test("POST /api/contact blocks fast bot payloads missing _elapsed_ms", async () => {
  const req = new Request("https://example.workers.dev/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10" },
    body: JSON.stringify({ name: "Bot", email: "bot@example.com", subject: "Hi", message: "Spam" })
  });
  const res = await worker.fetch(req, createEnv());
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.ok, false);
});

test("POST /api/admin/login fails closed with 503 on production host when ADMIN_PASSWORD is unset", async () => {
  const db = createMockDb({
    first(sql) {
      if (sql.includes("FROM rate_limits")) return null;
      if (sql.includes("FROM admin_users")) return null;
      return null;
    }
  });
  const req = new Request("https://local-coffee-shop.livebd.workers.dev/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.11" },
    body: JSON.stringify({ username: "owner", password: "any-password" })
  });
  const res = await worker.fetch(req, createEnv(db));
  assert.equal(res.status, 503);
});

test("GET /api/admin/users rejects unauthenticated callers with 401", async () => {
  const req = new Request("https://example.workers.dev/api/admin/users");
  const res = await worker.fetch(req, createEnv());
  assert.equal(res.status, 401);
});

test("SEO files and static _headers match security contract", () => {
  const robots = readFileSync("apps/web/robots.txt", "utf8");
  const sitemap = readFileSync("apps/web/sitemap.xml", "utf8");
  const headersFile = readFileSync("apps/web/_headers", "utf8");
  assert.match(robots, /Disallow:\s*\/admin/);
  assert.match(sitemap, /https:\/\/local-coffee-shop\.livebd\.workers\.dev\//);
  assert.match(headersFile, /X-Frame-Options:\s*DENY/);
});
