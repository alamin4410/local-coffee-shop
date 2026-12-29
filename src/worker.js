const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cache-Control": "no-store"
};

const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://maps.google.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-z0-9_.-]{3,32}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_BODY_BYTES = 32768;
const MAX_MEDIA_BODY_BYTES = 1048576;
const SESSION_TTL_SECONDS = 86400;

const SETTING_RULES = {
  brand_name: { max: 80, required: true, ownerOnly: true },
  currency: { max: 8, required: true, ownerOnly: true },
  address: { max: 200 },
  phone: { max: 40 },
  email: { max: 160, type: "email" },
  weekday_hours: { max: 60 },
  weekend_hours: { max: 60 },
  hours_summary: { max: 120 },
  map_query: { max: 200 },
  facebook_url: { max: 300, type: "url" },
  instagram_url: { max: 300, type: "url" },
  twitter_url: { max: 300, type: "url" },
  story_text: { max: 1000 },
  mission_text: { max: 1000 },
  hero_eyebrow: { max: 80 },
  hero_subtitle: { max: 260 },
  hero_photo_url: { max: 300, type: "photo" },
  hero_trust_1_title: { max: 40 },
  hero_trust_1_sub: { max: 60 },
  hero_trust_2_title: { max: 40 },
  hero_trust_2_sub: { max: 60 },
  hero_trust_3_title: { max: 40 },
  hero_trust_3_sub: { max: 60 },
  show_highlights: { max: 1, type: "bool", ownerOnly: true },
  show_favorites: { max: 1, type: "bool", ownerOnly: true },
  show_hours: { max: 1, type: "bool", ownerOnly: true },
  show_reviews: { max: 1, type: "bool", ownerOnly: true },
  show_about: { max: 1, type: "bool", ownerOnly: true },
  show_team: { max: 1, type: "bool", ownerOnly: true },
  show_menu: { max: 1, type: "bool", ownerOnly: true },
  show_gallery: { max: 1, type: "bool", ownerOnly: true },
  show_newsletter: { max: 1, type: "bool", ownerOnly: true }
};

const INTERNAL_SETTINGS = new Set([
  "team_seeded",
  "categories_seeded",
  "menu_seeded",
  "highlights_seeded",
  "gallery_seeded",
  "hero_media_id"
]);

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...BASE_HEADERS, ...extraHeaders }
  });
}

function methodNotAllowed(allowed) {
  return json(
    { ok: false, error: `Method not allowed. Use ${allowed}.` },
    405,
    { Allow: allowed }
  );
}

function withSecurityHeaders(assetResponse) {
  const headers = new Headers(assetResponse.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const contentType = headers.get("Content-Type") || "";
  if (contentType.includes("text/html")) {
    headers.set("Content-Security-Policy", HTML_CSP);
  }
  return new Response(assetResponse.body, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers
  });
}

function getClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get("X-Forwarded-For");
  if (xff) return xff.split(",")[0].trim();
  return "local";
}

function getExpectedAdminPassword(env, url) {
  if (env.ADMIN_PASSWORD) return env.ADMIN_PASSWORD;
  const h = url.hostname;
  if (
    h === "127.0.0.1" ||
    h === "localhost" ||
    h.startsWith("10.") ||
    h.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  ) {
    return "admin123";
  }
  return null;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(str)));
  return bytesToHex(new Uint8Array(buf));
}

async function constantTimeEqual(a, b) {
  const [hashA, hashB] = await Promise.all([sha256Hex(a), sha256Hex(b)]);
  let diff = 0;
  for (let i = 0; i < hashA.length; i++) {
    diff |= hashA.charCodeAt(i) ^ hashB.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(password)),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return `pbkdf2$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
}

async function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split("$");
  if (parts.length !== 3 || parts[0] !== "pbkdf2") return false;
  const salt = hexToBytes(parts[1]);
  const expectedHex = parts[2];
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(password)),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  const actualHex = bytesToHex(new Uint8Array(bits));
  return constantTimeEqual(actualHex, expectedHex);
}

async function checkRateLimit(env, bucketKey, maxRequests, windowSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (bucket_key, count, window_start)
     VALUES (?, 1, ?)
     ON CONFLICT(bucket_key) DO UPDATE SET
       count = CASE
         WHEN (? - rate_limits.window_start) >= ? THEN 1
         ELSE rate_limits.count + 1
       END,
       window_start = CASE
         WHEN (? - rate_limits.window_start) >= ? THEN ?
         ELSE rate_limits.window_start
       END
     RETURNING count, window_start`
  )
    .bind(bucketKey, now, now, windowSeconds, now, windowSeconds, now)
    .first();

  if (Math.random() < 0.05) {
    await env.DB.prepare("DELETE FROM rate_limits WHERE window_start < ?")
      .bind(now - 3600)
      .run()
      .catch(() => {});
  }

  const count = Number(row?.count || 1);
  const windowStart = Number(row?.window_start || now);
  const retryAfter = Math.max(1, windowSeconds - (now - windowStart));
  return { allowed: count <= maxRequests, count, retryAfter };
}

async function isBucketBlocked(env, bucketKey, maxRequests, windowSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    "SELECT count, window_start FROM rate_limits WHERE bucket_key = ?"
  )
    .bind(bucketKey)
    .first();
  if (!row) return { blocked: false, retryAfter: 0 };
  const elapsed = now - Number(row.window_start);
  if (elapsed >= windowSeconds) return { blocked: false, retryAfter: 0 };
  if (Number(row.count) >= maxRequests) {
    return { blocked: true, retryAfter: Math.max(1, windowSeconds - elapsed) };
  }
  return { blocked: false, retryAfter: 0 };
}

function isBotSubmission(body) {
  if (!body || typeof body !== "object") return "Submission rejected.";
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return "Submission rejected.";
  }
  const elapsed = Number(body._elapsed_ms);
  if (!Number.isFinite(elapsed) || elapsed < 700) {
    return "Please take a moment before submitting.";
  }
  return false;
}

function parsePagination(url, defaultLimit, maxLimit) {
  const rawLimit = Number(url.searchParams.get("limit"));
  const rawOffset = Number(url.searchParams.get("offset"));
  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaultLimit;
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  return { limit, offset };
}

async function readJsonBody(request, maxBytes = MAX_BODY_BYTES) {
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > maxBytes) {
    return { tooLarge: true, data: null };
  }
  const text = await request.text().catch(() => "");
  if (text.length > maxBytes) {
    return { tooLarge: true, data: null };
  }
  if (!text) return { tooLarge: false, data: null };
  try {
    return { tooLarge: false, data: JSON.parse(text) };
  } catch {
    return { tooLarge: false, data: null };
  }
}

function isSafePhotoUrl(val) {
  if (!val) return true;
  if (val.startsWith("assets/") && !val.includes("..") && !val.includes("\\")) return true;
  if (/^\/api\/media\/\d+$/.test(val)) return true;
  return /^https?:\/\/[^\s]+$/i.test(val);
}

function parseDataImage(dataUri) {
  if (typeof dataUri !== "string") return null;
  const match = dataUri.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const [, mimeType, base64] = match;
  if (base64.length > 950000) return null;
  return { mimeType, base64 };
}

async function deleteMediaRow(env, mediaId) {
  if (!mediaId) return;
  await env.DB.prepare("DELETE FROM media WHERE id = ?").bind(mediaId).run().catch(() => {});
}

async function resolveMediaMutation(env, body, existing = null, { requirePhoto = false, allowClear = false } = {}) {
  let photoUrl = existing ? existing.photo_url : "";
  let mediaId = existing ? existing.media_id : null;
  let oldMediaToDelete = null;

  if (body?.photo_data) {
    const parsed = parseDataImage(body.photo_data);
    if (!parsed) return { error: "Invalid image upload. Use JPEG, PNG, or WebP." };
    const mediaRes = await env.DB.prepare("INSERT INTO media (mime_type, data_base64) VALUES (?, ?)")
      .bind(parsed.mimeType, parsed.base64)
      .run();
    if (existing?.media_id) oldMediaToDelete = existing.media_id;
    mediaId = mediaRes.meta?.last_row_id;
    photoUrl = `/api/media/${mediaId}`;
    return { photoUrl, mediaId, oldMediaToDelete };
  }

  if (allowClear && body?.clear_photo) {
    if (existing?.media_id) oldMediaToDelete = existing.media_id;
    return { photoUrl: "", mediaId: null, oldMediaToDelete };
  }

  if (!existing || body?.photo_url !== undefined) {
    const nextUrl = typeof body?.photo_url === "string"
      ? body.photo_url.trim()
      : (existing ? String(body.photo_url).trim() : "");
    if (requirePhoto && (!nextUrl || !isSafePhotoUrl(nextUrl))) {
      return {
        error: existing
          ? "Valid photo URL is required."
          : "Please upload an image or provide a valid photo URL."
      };
    }
    if (!requirePhoto && nextUrl && !isSafePhotoUrl(nextUrl)) {
      return { error: "Photo URL must start with http(s):// or assets/." };
    }
    if (existing && nextUrl !== existing.photo_url && existing.media_id) {
      oldMediaToDelete = existing.media_id;
      mediaId = null;
    }
    photoUrl = nextUrl;
  }

  return { photoUrl, mediaId, oldMediaToDelete };
}

async function createCategorySlug(input) {
  const clean = String(input || "").trim();
  if (!clean) return "";
  const ascii = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  if (ascii) return ascii;
  const digest = await sha256Hex(clean);
  return `cat-${digest.slice(0, 10)}`;
}

async function logAudit(env, user, action, target = "") {
  try {
    await env.DB.prepare(
      "INSERT INTO audit_logs (actor_username, actor_role, action, target) VALUES (?, ?, ?, ?)"
    )
      .bind(user.username, user.role, action, String(target || "").slice(0, 200))
      .run();
  } catch {}
}

async function authenticateSession(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const user = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.role, u.is_active, s.expires_at
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first();

  if (!user || !user.is_active || Number(user.expires_at) <= now) {
    if (user && Number(user.expires_at) <= now) {
      await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(tokenHash).run().catch(() => {});
    }
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role,
    tokenHash
  };
}

async function getSiteData(env) {
  const [settingsRes, teamRes, catsRes, menuRes, highlightsRes, galleryRes] = await Promise.all([
    env.DB.prepare("SELECT key, value FROM site_settings").all(),
    env.DB.prepare(
      "SELECT id, name, role, photo_url, sort_order, created_at FROM team_members ORDER BY sort_order ASC, id ASC"
    ).all(),
    env.DB.prepare(
      "SELECT id, slug, name, icon, sort_order, created_at FROM menu_categories ORDER BY sort_order ASC, id ASC"
    ).all(),
    env.DB.prepare(
      "SELECT id, name, category, price, description, badge, is_favorite, sort_order, created_at FROM menu_items ORDER BY sort_order ASC, id ASC"
    ).all(),
    env.DB.prepare(
      "SELECT id, title, description, icon_key, photo_url, sort_order, created_at FROM highlight_cards ORDER BY sort_order ASC, id ASC"
    ).all(),
    env.DB.prepare(
      "SELECT id, caption, alt_text, photo_url, sort_order, created_at FROM gallery_items ORDER BY sort_order ASC, id ASC"
    ).all()
  ]);

  const settings = {};
  for (const row of settingsRes.results || []) {
    if (!INTERNAL_SETTINGS.has(row.key) && Object.prototype.hasOwnProperty.call(SETTING_RULES, row.key)) {
      settings[row.key] = row.value;
    }
  }

  return {
    settings,
    team: teamRes.results || [],
    categories: catsRes.results || [],
    menu: menuRes.results || [],
    highlights: highlightsRes.results || [],
    gallery: galleryRes.results || []
  };
}

function base64ToUint8Array(base64) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith("/api/")) {
      const assetResponse = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetResponse);
    }

    try {
      const clientIp = getClientIp(request);

      // Public: Full site config, categories, menu, team, highlights, gallery
      if (pathname === "/api/site") {
        if (request.method !== "GET") return methodNotAllowed("GET");
        const data = await getSiteData(env);
        return json({ ok: true, ...data });
      }

      // Public: Serve uploaded media images stored in D1
      const mediaMatch = pathname.match(/^\/api\/media\/(\d+)$/);
      if (mediaMatch) {
        if (request.method !== "GET") return methodNotAllowed("GET");
        const id = Number(mediaMatch[1]);
        const row = await env.DB.prepare("SELECT mime_type, data_base64 FROM media WHERE id = ?")
          .bind(id)
          .first();
        if (!row) {
          return json({ ok: false, error: "Image not found." }, 404);
        }
        return new Response(base64ToUint8Array(row.data_base64), {
          status: 200,
          headers: {
            "Content-Type": row.mime_type,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=86400"
          }
        });
      }

      // Public: Contact form
      if (pathname === "/api/contact") {
        if (request.method !== "POST") return methodNotAllowed("POST");
        const { tooLarge, data: body } = await readJsonBody(request);
        if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

        const botMsg = isBotSubmission(body);
        if (botMsg) return json({ ok: false, error: botMsg }, 400);

        const rl = await checkRateLimit(env, `contact:${clientIp}`, 8, 600);
        if (!rl.allowed) {
          return json(
            { ok: false, error: "Too many messages sent. Please wait a few minutes and try again." },
            429,
            { "Retry-After": String(rl.retryAfter) }
          );
        }

        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const email = typeof body?.email === "string" ? body.email.trim() : "";
        const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
        const message = typeof body?.message === "string" ? body.message.trim() : "";

        if (!name || !email || !subject || !message) {
          return json({ ok: false, error: "All fields are required." }, 400);
        }
        if (!EMAIL_RE.test(email) || email.length > 200) {
          return json({ ok: false, error: "Please enter a valid email address." }, 400);
        }
        if (name.length > 120 || subject.length > 200 || message.length > 5000) {
          return json({ ok: false, error: "Input exceeds maximum allowed length." }, 400);
        }

        const dup = await env.DB.prepare(
          "SELECT id FROM contact_messages WHERE email = ? AND subject = ? AND message = ? AND created_at >= datetime('now', '-10 minutes') LIMIT 1"
        )
          .bind(email, subject, message)
          .first();
        if (dup) {
          return json({ ok: false, error: "Duplicate message detected. We already received this recently." }, 429);
        }

        await env.DB.prepare(
          "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)"
        )
          .bind(name, email, subject, message)
          .run();

        return json({
          ok: true,
          message: "Thank you! Your message has been received by our team."
        });
      }

      // Public: Reviews list & submit
      if (pathname === "/api/reviews") {
        if (request.method === "GET") {
          const { limit, offset } = parsePagination(url, 50, 100);
          const { results } = await env.DB.prepare(
            "SELECT id, name, rating, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY id DESC LIMIT ? OFFSET ?"
          )
            .bind(limit, offset)
            .all();
          return json({ ok: true, reviews: results });
        }

        if (request.method === "POST") {
          const { tooLarge, data: body } = await readJsonBody(request);
          if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

          const botMsg = isBotSubmission(body);
          if (botMsg) return json({ ok: false, error: botMsg }, 400);

          const rl = await checkRateLimit(env, `reviews:${clientIp}`, 8, 600);
          if (!rl.allowed) {
            return json(
              { ok: false, error: "Too many review submissions. Please wait a few minutes and try again." },
              429,
              { "Retry-After": String(rl.retryAfter) }
            );
          }

          const name = typeof body?.name === "string" ? body.name.trim() : "";
          const comment = typeof body?.comment === "string" ? body.comment.trim() : "";
          const rating = Number(body?.rating);

          if (!name || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
            return json({ ok: false, error: "Name, rating (1-5), and review are required." }, 400);
          }
          if (name.length > 120 || comment.length > 2000) {
            return json({ ok: false, error: "Review exceeds maximum allowed length." }, 400);
          }

          const dup = await env.DB.prepare(
            "SELECT id FROM reviews WHERE name = ? AND comment = ? AND created_at >= datetime('now', '-10 minutes') LIMIT 1"
          )
            .bind(name, comment)
            .first();
          if (dup) {
            return json({ ok: false, error: "Duplicate review detected. Thank you for your feedback!" }, 429);
          }

          await env.DB.prepare(
            "INSERT INTO reviews (name, rating, comment, status) VALUES (?, ?, ?, 'pending')"
          )
            .bind(name, rating, comment)
            .run();

          return json({
            ok: true,
            message: "Thank you! Your review has been received and will be published after admin approval."
          });
        }

        return methodNotAllowed("GET, POST");
      }

      // Public: Newsletter subscription
      if (pathname === "/api/newsletter") {
        if (request.method !== "POST") return methodNotAllowed("POST");
        const { tooLarge, data: body } = await readJsonBody(request);
        if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

        const botMsg = isBotSubmission(body);
        if (botMsg) return json({ ok: false, error: botMsg }, 400);

        const rl = await checkRateLimit(env, `newsletter:${clientIp}`, 8, 600);
        if (!rl.allowed) {
          return json(
            { ok: false, error: "Too many subscription attempts. Please try again shortly." },
            429,
            { "Retry-After": String(rl.retryAfter) }
          );
        }

        const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
        if (!email || !EMAIL_RE.test(email) || email.length > 200) {
          return json({ ok: false, error: "Please enter a valid email address." }, 400);
        }

        await env.DB.prepare(
          "INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)"
        )
          .bind(email)
          .run();

        return json({
          ok: true,
          message: "Welcome to the Morning Club! Check your inbox soon."
        });
      }

      // Admin Login (publicly reachable, brute-force protected)
      if (pathname === "/api/admin/login") {
        if (request.method !== "POST") return methodNotAllowed("POST");
        const failKey = `admin_fail:${clientIp}`;
        const lockout = await isBucketBlocked(env, failKey, 5, 900);
        if (lockout.blocked) {
          return json(
            { ok: false, error: "Too many failed login attempts. Please wait 15 minutes and try again." },
            429,
            { "Retry-After": String(lockout.retryAfter) }
          );
        }

        const { tooLarge, data: body } = await readJsonBody(request);
        if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

        const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "owner";
        const password = typeof body?.password === "string" ? body.password : "";
        if (!username || !password) {
          return json({ ok: false, error: "Username and password are required." }, 400);
        }

        let user = await env.DB.prepare(
          "SELECT id, username, display_name, role, password_hash, is_active FROM admin_users WHERE username = ?"
        )
          .bind(username)
          .first();

        let authenticated = false;
        if (user) {
          if (Number(user.is_active) === 1) {
            authenticated = await verifyPassword(password, user.password_hash);
          }
        } else {
          // Bootstrap owner if no active owner exists yet
          const ownerExists = await env.DB.prepare(
            "SELECT id FROM admin_users WHERE role = 'owner' AND is_active = 1 LIMIT 1"
          ).first();
          const expected = getExpectedAdminPassword(env, url);
          if (!ownerExists && !expected) {
            return json({ ok: false, error: "Admin password is not configured." }, 503);
          }
          if (!ownerExists && (username === "owner" || username === "admin")) {
            const match = await constantTimeEqual(password, expected);
            if (match) {
              const pwHash = await hashPassword(password);
              const res = await env.DB.prepare(
                "INSERT INTO admin_users (username, display_name, role, password_hash, is_active) VALUES (?, ?, 'owner', ?, 1)"
              )
                .bind(username, "Shop Owner", pwHash)
                .run();
              user = {
                id: res.meta?.last_row_id,
                username,
                display_name: "Shop Owner",
                role: "owner",
                is_active: 1
              };
              authenticated = true;
              await logAudit(env, user, "bootstrap_owner_created", username);
            }
          }
        }

        if (!authenticated || !user) {
          await checkRateLimit(env, failKey, 5, 900);
          return json({ ok: false, error: "Invalid username or password." }, 401);
        }

        await env.DB.prepare("DELETE FROM rate_limits WHERE bucket_key = ?").bind(failKey).run().catch(() => {});
        const now = Math.floor(Date.now() / 1000);
        const token = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
        const tokenHash = await sha256Hex(token);

        await env.DB.prepare(
          "INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"
        )
          .bind(tokenHash, user.id, now + SESSION_TTL_SECONDS)
          .run();

        if (Math.random() < 0.1) {
          await env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").bind(now).run().catch(() => {});
        }

        await logAudit(env, user, "login", username);

        return json({
          ok: true,
          token,
          user: {
            id: user.id,
            username: user.username,
            display_name: user.display_name,
            role: user.role
          }
        });
      }

      // Authenticated Admin Routes
      if (pathname.startsWith("/api/admin/")) {
        const currentUser = await authenticateSession(request, env);
        if (!currentUser) {
          return json({ ok: false, error: "Unauthorized" }, 401);
        }

        const requireRole = (roles) => {
          if (!roles.includes(currentUser.role)) {
            return json({ ok: false, error: "Forbidden: insufficient role permissions." }, 403);
          }
          return null;
        };

        // Logout current session
        if (pathname === "/api/admin/logout") {
          if (request.method !== "POST") return methodNotAllowed("POST");
          await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?")
            .bind(currentUser.tokenHash)
            .run();
          await logAudit(env, currentUser, "logout", currentUser.username);
          return json({ ok: true });
        }

        // Self-service password change
        if (pathname === "/api/admin/me/password") {
          if (request.method !== "POST") return methodNotAllowed("POST");
          const { tooLarge, data: body } = await readJsonBody(request);
          if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

          const currentPw = typeof body?.current_password === "string" ? body.current_password : "";
          const newPw = typeof body?.new_password === "string" ? body.new_password : "";
          if (!currentPw || newPw.length < 6 || newPw.length > 100) {
            return json({ ok: false, error: "Current password and a new password (6-100 chars) are required." }, 400);
          }

          const row = await env.DB.prepare("SELECT password_hash FROM admin_users WHERE id = ?")
            .bind(currentUser.id)
            .first();
          const valid = row && (await verifyPassword(currentPw, row.password_hash));
          if (!valid) {
            return json({ ok: false, error: "Current password is incorrect." }, 400);
          }

          const nextHash = await hashPassword(newPw);
          await env.DB.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?")
            .bind(nextHash, currentUser.id)
            .run();
          await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id = ? AND token_hash != ?")
            .bind(currentUser.id, currentUser.tokenHash)
            .run();
          await logAudit(env, currentUser, "change_own_password", currentUser.username);
          return json({ ok: true, message: "Password updated successfully." });
        }

        // Get full site CMS payload + current user info
        if (pathname === "/api/admin/site") {
          if (request.method !== "GET") return methodNotAllowed("GET");
          const data = await getSiteData(env);
          return json({
            ok: true,
            user: {
              id: currentUser.id,
              username: currentUser.username,
              display_name: currentUser.display_name,
              role: currentUser.role
            },
            ...data
          });
        }

        // Owner-only: Users & RBAC management
        if (pathname === "/api/admin/users") {
          const denied = requireRole(["owner"]);
          if (denied) return denied;

          if (request.method === "GET") {
            const { results } = await env.DB.prepare(
              "SELECT id, username, display_name, role, is_active, created_at FROM admin_users ORDER BY CASE role WHEN 'owner' THEN 1 WHEN 'manager' THEN 2 ELSE 3 END, id ASC"
            ).all();
            return json({ ok: true, users: results });
          }

          if (request.method === "POST") {
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

            const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
            const displayName = typeof body?.display_name === "string" ? body.display_name.trim() : "";
            const role = body?.role === "owner" || body?.role === "manager" || body?.role === "staff" ? body.role : "";
            const password = typeof body?.password === "string" ? body.password : "";

            if (!USERNAME_RE.test(username)) {
              return json({ ok: false, error: "Username must be 3-32 lowercase letters, numbers, dots, underscores, or hyphens." }, 400);
            }
            if (!displayName || displayName.length > 80 || !role || password.length < 6 || password.length > 100) {
              return json({ ok: false, error: "Display name, valid role, and password (6+ chars) are required." }, 400);
            }

            const existing = await env.DB.prepare("SELECT id FROM admin_users WHERE username = ?").bind(username).first();
            if (existing) {
              return json({ ok: false, error: "Username already exists." }, 409);
            }

            const pwHash = await hashPassword(password);
            const res = await env.DB.prepare(
              "INSERT INTO admin_users (username, display_name, role, password_hash, is_active) VALUES (?, ?, ?, ?, 1)"
            )
              .bind(username, displayName, role, pwHash)
              .run();

            await logAudit(env, currentUser, "create_user", `${username} (${role})`);
            return json({ ok: true, id: res.meta?.last_row_id, message: `User '${username}' created.` });
          }

          return methodNotAllowed("GET, POST");
        }

        const userMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
        if (userMatch) {
          const denied = requireRole(["owner"]);
          if (denied) return denied;
          const targetId = Number(userMatch[1]);
          const targetUser = await env.DB.prepare(
            "SELECT id, username, display_name, role, is_active FROM admin_users WHERE id = ?"
          )
            .bind(targetId)
            .first();
          if (!targetUser) return json({ ok: false, error: "User not found." }, 404);

          if (request.method === "PATCH") {
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

            const displayName = body?.display_name !== undefined ? String(body.display_name).trim() : targetUser.display_name;
            const role = body?.role !== undefined ? body.role : targetUser.role;
            const isActive = body?.is_active !== undefined ? (body.is_active ? 1 : 0) : targetUser.is_active;

            if (!displayName || displayName.length > 80 || !["owner", "manager", "staff"].includes(role)) {
              return json({ ok: false, error: "Valid display name and role are required." }, 400);
            }

            // Protect against locking out all active owners
            if (targetUser.role === "owner" && (role !== "owner" || !isActive)) {
              const otherOwner = await env.DB.prepare(
                "SELECT id FROM admin_users WHERE role = 'owner' AND is_active = 1 AND id != ? LIMIT 1"
              )
                .bind(targetId)
                .first();
              if (!otherOwner) {
                return json({ ok: false, error: "Cannot demote or disable the last active owner." }, 400);
              }
            }

            if (body?.password !== undefined && String(body.password).length > 0) {
              const pw = String(body.password);
              if (pw.length < 6 || pw.length > 100) {
                return json({ ok: false, error: "Password must be 6-100 characters." }, 400);
              }
              const pwHash = await hashPassword(pw);
              await env.DB.prepare(
                "UPDATE admin_users SET display_name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?"
              )
                .bind(displayName, role, isActive, pwHash, targetId)
                .run();
            } else {
              await env.DB.prepare(
                "UPDATE admin_users SET display_name = ?, role = ?, is_active = ? WHERE id = ?"
              )
                .bind(displayName, role, isActive, targetId)
                .run();
            }

            if (!isActive) {
              await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id = ?").bind(targetId).run();
            }

            await logAudit(env, currentUser, "update_user", `${targetUser.username} -> ${role} (${isActive ? "active" : "disabled"})`);
            return json({ ok: true, message: "User updated." });
          }

          if (request.method === "DELETE") {
            if (targetId === currentUser.id) {
              return json({ ok: false, error: "You cannot delete your own account while logged in." }, 400);
            }
            if (targetUser.role === "owner") {
              const otherOwner = await env.DB.prepare(
                "SELECT id FROM admin_users WHERE role = 'owner' AND is_active = 1 AND id != ? LIMIT 1"
              )
                .bind(targetId)
                .first();
              if (!otherOwner) {
                return json({ ok: false, error: "Cannot delete the last active owner." }, 400);
              }
            }
            await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id = ?").bind(targetId).run();
            await env.DB.prepare("DELETE FROM admin_users WHERE id = ?").bind(targetId).run();
            await logAudit(env, currentUser, "delete_user", targetUser.username);
            return json({ ok: true, message: "User deleted." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Owner-only: Audit Log
        if (pathname === "/api/admin/audit") {
          const denied = requireRole(["owner"]);
          if (denied) return denied;
          if (request.method !== "GET") return methodNotAllowed("GET");
          const { limit, offset } = parsePagination(url, 50, 200);
          const { results } = await env.DB.prepare(
            "SELECT id, actor_username, actor_role, action, target, created_at FROM audit_logs ORDER BY id DESC LIMIT ? OFFSET ?"
          )
            .bind(limit, offset)
            .all();
          return json({ ok: true, logs: results });
        }

        // Settings update (Owner full; Manager cannot change Owner-only keys: brand_name, currency, show_*)
        if (pathname === "/api/admin/settings") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "PUT") return methodNotAllowed("PUT");
          const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
          if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);
          if (!body || typeof body !== "object") {
            return json({ ok: false, error: "Invalid settings payload." }, 400);
          }

          const existingRows = await env.DB.prepare("SELECT key, value FROM site_settings").all();
          const existingMap = Object.fromEntries((existingRows.results || []).map((r) => [r.key, r.value]));

          const updates = [];
          for (const [key, rule] of Object.entries(SETTING_RULES)) {
            if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
            let val = typeof body[key] === "string" ? body[key].trim() : String(body[key] ?? "").trim();

            if (rule.type === "bool") {
              val = body[key] === true || body[key] === "1" || body[key] === 1 ? "1" : "0";
            }

            if (rule.ownerOnly && currentUser.role !== "owner" && val !== (existingMap[key] ?? "")) {
              return json({ ok: false, error: `Forbidden: only Owner can modify '${key}'.` }, 403);
            }

            if (rule.required && !val) {
              return json({ ok: false, error: `${key.replace(/_/g, " ")} is required.` }, 400);
            }
            if (val.length > rule.max) {
              return json({ ok: false, error: `${key.replace(/_/g, " ")} exceeds ${rule.max} characters.` }, 400);
            }
            if (val && rule.type === "email" && !EMAIL_RE.test(val)) {
              return json({ ok: false, error: "Please enter a valid contact email address." }, 400);
            }
            if (val && rule.type === "url" && !/^https?:\/\/[^\s]+$/i.test(val)) {
              return json({ ok: false, error: `${key.replace(/_/g, " ")} must start with http:// or https://.` }, 400);
            }
            if (val && rule.type === "photo" && !isSafePhotoUrl(val)) {
              return json({ ok: false, error: "Photo URL must start with http(s):// or assets/." }, 400);
            }
            if (key === "hero_photo_url" && !val) {
              val = "assets/hero-coffee.jpg";
            }
            updates.push([key, val]);
          }

          let oldHeroMediaToDelete = null;
          if (body.hero_photo_data) {
            const parsed = parseDataImage(body.hero_photo_data);
            if (!parsed) {
              return json({ ok: false, error: "Invalid hero image upload. Use JPEG, PNG, or WebP." }, 400);
            }
            const mediaRes = await env.DB.prepare("INSERT INTO media (mime_type, data_base64) VALUES (?, ?)")
              .bind(parsed.mimeType, parsed.base64)
              .run();
            const newMediaId = mediaRes.meta?.last_row_id;
            if (existingMap.hero_media_id) oldHeroMediaToDelete = Number(existingMap.hero_media_id);
            updates.push(["hero_media_id", String(newMediaId)]);
            updates.push(["hero_photo_url", `/api/media/${newMediaId}`]);
          } else if (body.clear_hero_photo) {
            if (existingMap.hero_media_id) oldHeroMediaToDelete = Number(existingMap.hero_media_id);
            updates.push(["hero_media_id", ""]);
            updates.push(["hero_photo_url", "assets/hero-coffee.jpg"]);
          } else if (
            Object.prototype.hasOwnProperty.call(body, "hero_photo_url") &&
            existingMap.hero_media_id &&
            String(body.hero_photo_url || "").trim() !== (existingMap.hero_photo_url || "")
          ) {
            oldHeroMediaToDelete = Number(existingMap.hero_media_id);
            updates.push(["hero_media_id", ""]);
          }

          if (!updates.length) {
            return json({ ok: false, error: "No valid settings fields provided." }, 400);
          }

          const stmt = env.DB.prepare(
            "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
          );
          await env.DB.batch(updates.map(([k, v]) => stmt.bind(k, v)));

          if (oldHeroMediaToDelete) {
            await env.DB.prepare("DELETE FROM media WHERE id = ?").bind(oldHeroMediaToDelete).run().catch(() => {});
          }

          await logAudit(env, currentUser, "update_settings", `${updates.length} fields`);
          const data = await getSiteData(env);
          return json({ ok: true, message: "Business settings saved.", settings: data.settings });
        }

        // Menu Categories CRUD (Owner + Manager)
        if (pathname === "/api/admin/categories") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method === "GET") {
            const { results } = await env.DB.prepare(
              "SELECT id, slug, name, icon, sort_order, created_at FROM menu_categories ORDER BY sort_order ASC, id ASC"
            ).all();
            return json({ ok: true, categories: results });
          }
          if (request.method === "POST") {
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

            const name = typeof body?.name === "string" ? body.name.trim() : "";
            const icon = typeof body?.icon === "string" ? body.icon.trim() : "";
            const slug = await createCategorySlug(body?.slug || name);
            if (!name || name.length > 50 || !slug || !SLUG_RE.test(slug) || icon.length > 16) {
              return json({ ok: false, error: "Valid category name (1-50 chars) is required." }, 400);
            }

            const exists = await env.DB.prepare("SELECT id FROM menu_categories WHERE slug = ?").bind(slug).first();
            if (exists) {
              return json({ ok: false, error: "A category with that name already exists." }, 409);
            }

            const maxRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_categories").first();
            const sortOrder = Number(body?.sort_order) || (Number(maxRow?.m || 0) + 1);

            const res = await env.DB.prepare(
              "INSERT INTO menu_categories (slug, name, icon, sort_order) VALUES (?, ?, ?, ?)"
            )
              .bind(slug, name, icon, sortOrder)
              .run();

            await logAudit(env, currentUser, "create_category", `${name} (${slug})`);
            return json({ ok: true, id: res.meta?.last_row_id, slug, message: "Category added." });
          }
          return methodNotAllowed("GET, POST");
        }

        const catMatch = pathname.match(/^\/api\/admin\/categories\/(\d+)$/);
        if (catMatch) {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          const id = Number(catMatch[1]);
          const existing = await env.DB.prepare(
            "SELECT id, slug, name, icon, sort_order FROM menu_categories WHERE id = ?"
          )
            .bind(id)
            .first();
          if (!existing) return json({ ok: false, error: "Category not found." }, 404);

          if (request.method === "PATCH") {
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);
            const name = body?.name !== undefined ? String(body.name).trim() : existing.name;
            const icon = body?.icon !== undefined ? String(body.icon).trim() : existing.icon;
            const sortOrder = body?.sort_order !== undefined && Number.isInteger(Number(body.sort_order))
              ? Number(body.sort_order)
              : existing.sort_order;
            if (!name || name.length > 50 || icon.length > 16) {
              return json({ ok: false, error: "Valid category name (1-50 chars) is required." }, 400);
            }
            await env.DB.prepare("UPDATE menu_categories SET name = ?, icon = ?, sort_order = ? WHERE id = ?")
              .bind(name, icon, sortOrder, id)
              .run();
            await logAudit(env, currentUser, "update_category", `${existing.slug} -> ${name}`);
            return json({ ok: true, message: "Category updated." });
          }

          if (request.method === "DELETE") {
            const inUse = await env.DB.prepare("SELECT COUNT(*) AS c FROM menu_items WHERE category = ?")
              .bind(existing.slug)
              .first();
            if (Number(inUse?.c || 0) > 0) {
              return json({ ok: false, error: `Cannot delete '${existing.name}' while ${inUse.c} menu item(s) belong to it.` }, 409);
            }
            await env.DB.prepare("DELETE FROM menu_categories WHERE id = ?").bind(id).run();
            await logAudit(env, currentUser, "delete_category", existing.slug);
            return json({ ok: true, message: "Category deleted." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Team Members CRUD (Owner + Manager add/edit/reorder; Owner-only delete)
        if (pathname === "/api/admin/team") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "POST") return methodNotAllowed("POST");
          const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
          if (tooLarge) return json({ ok: false, error: "Photo or payload is too large (max ~950KB)." }, 413);

          const name = typeof body?.name === "string" ? body.name.trim() : "";
          const role = typeof body?.role === "string" ? body.role.trim() : "";

          if (!name || !role || name.length > 80 || role.length > 80) {
            return json({ ok: false, error: "Name and role (1-80 chars) are required." }, 400);
          }

          const media = await resolveMediaMutation(env, body, null);
          if (media.error) return json({ ok: false, error: media.error }, 400);

          const maxSortRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM team_members").first();
          const sortOrder = Number(body?.sort_order) || (Number(maxSortRow?.m || 0) + 1);
          const res = await env.DB.prepare(
            "INSERT INTO team_members (name, role, photo_url, media_id, sort_order) VALUES (?, ?, ?, ?, ?)"
          )
            .bind(name, role, media.photoUrl, media.mediaId, sortOrder)
            .run();

          await logAudit(env, currentUser, "add_team_member", name);
          return json({ ok: true, id: res.meta?.last_row_id, message: "Team member added." });
        }

        const teamMatch = pathname.match(/^\/api\/admin\/team\/(\d+)$/);
        if (teamMatch) {
          const id = Number(teamMatch[1]);
          const existing = await env.DB.prepare(
            "SELECT id, name, role, photo_url, media_id, sort_order FROM team_members WHERE id = ?"
          )
            .bind(id)
            .first();
          if (!existing) return json({ ok: false, error: "Team member not found." }, 404);

          if (request.method === "PATCH") {
            const denied = requireRole(["owner", "manager"]);
            if (denied) return denied;
            const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
            if (tooLarge) return json({ ok: false, error: "Photo or payload is too large." }, 413);

            const name = body?.name !== undefined ? String(body.name).trim() : existing.name;
            const role = body?.role !== undefined ? String(body.role).trim() : existing.role;
            if (!name || !role || name.length > 80 || role.length > 80) {
              return json({ ok: false, error: "Valid name and role (1-80 chars) are required." }, 400);
            }

            const media = await resolveMediaMutation(env, body, existing, { allowClear: true });
            if (media.error) return json({ ok: false, error: media.error }, 400);

            const sortOrder = body?.sort_order !== undefined && Number.isInteger(Number(body.sort_order))
              ? Number(body.sort_order)
              : existing.sort_order;

            await env.DB.prepare(
              "UPDATE team_members SET name = ?, role = ?, photo_url = ?, media_id = ?, sort_order = ? WHERE id = ?"
            )
              .bind(name, role, media.photoUrl, media.mediaId, sortOrder, id)
              .run();

            await deleteMediaRow(env, media.oldMediaToDelete);

            await logAudit(env, currentUser, "update_team_member", name);
            return json({ ok: true, message: "Team member updated." });
          }

          if (request.method === "DELETE") {
            const denied = requireRole(["owner"]);
            if (denied) return denied;
            await env.DB.prepare("DELETE FROM team_members WHERE id = ?").bind(id).run();
            await deleteMediaRow(env, existing.media_id);
            await logAudit(env, currentUser, "delete_team_member", existing.name);
            return json({ ok: true, message: "Team member removed." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Menu Items CRUD (Owner + Manager)
        if (pathname === "/api/admin/menu") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "POST") return methodNotAllowed("POST");
          const { tooLarge, data: body } = await readJsonBody(request);
          if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

          const name = typeof body?.name === "string" ? body.name.trim() : "";
          const category = typeof body?.category === "string" ? body.category.trim().toLowerCase() : "";
          const price = Number(body?.price);
          const description = typeof body?.description === "string" ? body.description.trim() : "";
          const badge = typeof body?.badge === "string" ? body.badge.trim() : "";
          const isFavorite = body?.is_favorite ? 1 : 0;

          if (!name || !category || !description || !Number.isFinite(price) || price < 0 || price > 100000) {
            return json({ ok: false, error: "Name, category, valid price, and description are required." }, 400);
          }
          if (name.length > 80 || description.length > 200 || badge.length > 30) {
            return json({ ok: false, error: "Menu item text exceeds allowed length." }, 400);
          }

          const catExists = await env.DB.prepare("SELECT id FROM menu_categories WHERE slug = ?").bind(category).first();
          if (!catExists) {
            return json({ ok: false, error: "Selected category does not exist." }, 400);
          }

          const maxSortRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM menu_items").first();
          const sortOrder = Number(body?.sort_order) || (Number(maxSortRow?.m || 0) + 1);

          const res = await env.DB.prepare(
            "INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(name, category, Math.round(price * 100) / 100, description, badge, isFavorite, sortOrder)
            .run();

          await logAudit(env, currentUser, "add_menu_item", `${name} (${category})`);
          return json({ ok: true, id: res.meta?.last_row_id, message: "Menu item added." });
        }

        const menuMatch = pathname.match(/^\/api\/admin\/menu\/(\d+)$/);
        if (menuMatch) {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          const id = Number(menuMatch[1]);
          const existing = await env.DB.prepare(
            "SELECT id, name, category, price, description, badge, is_favorite, sort_order FROM menu_items WHERE id = ?"
          )
            .bind(id)
            .first();
          if (!existing) return json({ ok: false, error: "Menu item not found." }, 404);

          if (request.method === "PATCH") {
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);

            const name = body?.name !== undefined ? String(body.name).trim() : existing.name;
            const category = body?.category !== undefined ? String(body.category).trim().toLowerCase() : existing.category;
            const price = body?.price !== undefined ? Number(body.price) : existing.price;
            const description = body?.description !== undefined ? String(body.description).trim() : existing.description;
            const badge = body?.badge !== undefined ? String(body.badge).trim() : existing.badge;
            const isFavorite = body?.is_favorite !== undefined ? (body.is_favorite ? 1 : 0) : existing.is_favorite;
            const sortOrder = body?.sort_order !== undefined && Number.isInteger(Number(body.sort_order))
              ? Number(body.sort_order)
              : existing.sort_order;

            if (!name || !category || !description || !Number.isFinite(price) || price < 0 || price > 100000 || name.length > 80 || description.length > 200 || badge.length > 30) {
              return json({ ok: false, error: "Valid name, category, price, and description are required." }, 400);
            }

            const catExists = await env.DB.prepare("SELECT id FROM menu_categories WHERE slug = ?").bind(category).first();
            if (!catExists) {
              return json({ ok: false, error: "Selected category does not exist." }, 400);
            }

            await env.DB.prepare(
              "UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, badge = ?, is_favorite = ?, sort_order = ? WHERE id = ?"
            )
              .bind(name, category, Math.round(price * 100) / 100, description, badge, isFavorite, sortOrder, id)
              .run();

            await logAudit(env, currentUser, "update_menu_item", name);
            return json({ ok: true, message: "Menu item updated." });
          }

          if (request.method === "DELETE") {
            await env.DB.prepare("DELETE FROM menu_items WHERE id = ?").bind(id).run();
            await logAudit(env, currentUser, "delete_menu_item", existing.name);
            return json({ ok: true, message: "Menu item deleted." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Highlight Cards CRUD (Owner + Manager)
        if (pathname === "/api/admin/highlights") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "POST") return methodNotAllowed("POST");
          const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
          if (tooLarge) return json({ ok: false, error: "Photo or payload is too large." }, 413);

          const title = typeof body?.title === "string" ? body.title.trim() : "";
          const description = typeof body?.description === "string" ? body.description.trim() : "";
          const iconKey = ["coffee", "pastry", "heart", "star"].includes(body?.icon_key) ? body.icon_key : "coffee";

          if (!title || !description || title.length > 80 || description.length > 240) {
            return json({ ok: false, error: "Title (1-80 chars) and description (1-240 chars) are required." }, 400);
          }

          const media = await resolveMediaMutation(env, body, null);
          if (media.error) return json({ ok: false, error: media.error }, 400);

          const maxRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM highlight_cards").first();
          const sortOrder = Number(body?.sort_order) || (Number(maxRow?.m || 0) + 1);
          const res = await env.DB.prepare(
            "INSERT INTO highlight_cards (title, description, icon_key, photo_url, media_id, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
          )
            .bind(title, description, iconKey, media.photoUrl, media.mediaId, sortOrder)
            .run();

          await logAudit(env, currentUser, "add_highlight", title);
          return json({ ok: true, id: res.meta?.last_row_id, message: "Highlight card added." });
        }

        const hlMatch = pathname.match(/^\/api\/admin\/highlights\/(\d+)$/);
        if (hlMatch) {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          const id = Number(hlMatch[1]);
          const existing = await env.DB.prepare(
            "SELECT id, title, description, icon_key, photo_url, media_id, sort_order FROM highlight_cards WHERE id = ?"
          )
            .bind(id)
            .first();
          if (!existing) return json({ ok: false, error: "Highlight card not found." }, 404);

          if (request.method === "PATCH") {
            const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
            if (tooLarge) return json({ ok: false, error: "Photo or payload is too large." }, 413);

            const title = body?.title !== undefined ? String(body.title).trim() : existing.title;
            const description = body?.description !== undefined ? String(body.description).trim() : existing.description;
            const iconKey = body?.icon_key !== undefined
              ? (["coffee", "pastry", "heart", "star"].includes(body.icon_key) ? body.icon_key : existing.icon_key)
              : existing.icon_key;

            if (!title || !description || title.length > 80 || description.length > 240) {
              return json({ ok: false, error: "Valid title and description are required." }, 400);
            }

            const media = await resolveMediaMutation(env, body, existing);
            if (media.error) return json({ ok: false, error: media.error }, 400);

            const sortOrder = body?.sort_order !== undefined && Number.isInteger(Number(body.sort_order))
              ? Number(body.sort_order)
              : existing.sort_order;

            await env.DB.prepare(
              "UPDATE highlight_cards SET title = ?, description = ?, icon_key = ?, photo_url = ?, media_id = ?, sort_order = ? WHERE id = ?"
            )
              .bind(title, description, iconKey, media.photoUrl, media.mediaId, sortOrder, id)
              .run();

            await deleteMediaRow(env, media.oldMediaToDelete);

            await logAudit(env, currentUser, "update_highlight", title);
            return json({ ok: true, message: "Highlight card updated." });
          }

          if (request.method === "DELETE") {
            await env.DB.prepare("DELETE FROM highlight_cards WHERE id = ?").bind(id).run();
            await deleteMediaRow(env, existing.media_id);
            await logAudit(env, currentUser, "delete_highlight", existing.title);
            return json({ ok: true, message: "Highlight card deleted." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Gallery Items CRUD (Owner + Manager)
        if (pathname === "/api/admin/gallery") {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "POST") return methodNotAllowed("POST");
          const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
          if (tooLarge) return json({ ok: false, error: "Photo or payload is too large (max ~950KB)." }, 413);

          const caption = typeof body?.caption === "string" ? body.caption.trim() : "";
          const altText = typeof body?.alt_text === "string" && body.alt_text.trim() ? body.alt_text.trim() : caption;

          if (!caption || caption.length > 80 || altText.length > 160) {
            return json({ ok: false, error: "Caption (1-80 chars) is required." }, 400);
          }

          const media = await resolveMediaMutation(env, body, null, { requirePhoto: true });
          if (media.error) return json({ ok: false, error: media.error }, 400);

          const maxRow = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM gallery_items").first();
          const sortOrder = Number(body?.sort_order) || (Number(maxRow?.m || 0) + 1);
          const res = await env.DB.prepare(
            "INSERT INTO gallery_items (caption, alt_text, photo_url, media_id, sort_order) VALUES (?, ?, ?, ?, ?)"
          )
            .bind(caption, altText, media.photoUrl, media.mediaId, sortOrder)
            .run();

          await logAudit(env, currentUser, "add_gallery_item", caption);
          return json({ ok: true, id: res.meta?.last_row_id, message: "Gallery photo added." });
        }

        const galMatch = pathname.match(/^\/api\/admin\/gallery\/(\d+)$/);
        if (galMatch) {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          const id = Number(galMatch[1]);
          const existing = await env.DB.prepare(
            "SELECT id, caption, alt_text, photo_url, media_id, sort_order FROM gallery_items WHERE id = ?"
          )
            .bind(id)
            .first();
          if (!existing) return json({ ok: false, error: "Gallery photo not found." }, 404);

          if (request.method === "PATCH") {
            const { tooLarge, data: body } = await readJsonBody(request, MAX_MEDIA_BODY_BYTES);
            if (tooLarge) return json({ ok: false, error: "Photo or payload is too large." }, 413);

            const caption = body?.caption !== undefined ? String(body.caption).trim() : existing.caption;
            const altText = body?.alt_text !== undefined ? String(body.alt_text).trim() : existing.alt_text;
            if (!caption || caption.length > 80 || !altText || altText.length > 160) {
              return json({ ok: false, error: "Valid caption and alt text are required." }, 400);
            }

            const media = await resolveMediaMutation(env, body, existing, { requirePhoto: true });
            if (media.error) return json({ ok: false, error: media.error }, 400);

            const sortOrder = body?.sort_order !== undefined && Number.isInteger(Number(body.sort_order))
              ? Number(body.sort_order)
              : existing.sort_order;

            await env.DB.prepare(
              "UPDATE gallery_items SET caption = ?, alt_text = ?, photo_url = ?, media_id = ?, sort_order = ? WHERE id = ?"
            )
              .bind(caption, altText, media.photoUrl, media.mediaId, sortOrder, id)
              .run();

            await deleteMediaRow(env, media.oldMediaToDelete);

            await logAudit(env, currentUser, "update_gallery_item", caption);
            return json({ ok: true, message: "Gallery photo updated." });
          }

          if (request.method === "DELETE") {
            await env.DB.prepare("DELETE FROM gallery_items WHERE id = ?").bind(id).run();
            await deleteMediaRow(env, existing.media_id);
            await logAudit(env, currentUser, "delete_gallery_item", existing.caption);
            return json({ ok: true, message: "Gallery photo deleted." });
          }

          return methodNotAllowed("PATCH, DELETE");
        }

        // Messages (Owner/Manager/Staff read+toggle; Owner/Manager delete)
        if (pathname === "/api/admin/messages") {
          const denied = requireRole(["owner", "manager", "staff"]);
          if (denied) return denied;
          if (request.method !== "GET") return methodNotAllowed("GET");
          const { limit, offset } = parsePagination(url, 100, 200);
          const [{ results }, countRow] = await Promise.all([
            env.DB.prepare(
              "SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages ORDER BY id DESC LIMIT ? OFFSET ?"
            )
              .bind(limit, offset)
              .all(),
            env.DB.prepare("SELECT COUNT(*) AS total FROM contact_messages").first()
          ]);
          return json({ ok: true, messages: results, total: countRow?.total ?? results.length });
        }

        const msgMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
        if (msgMatch) {
          const id = Number(msgMatch[1]);
          if (request.method === "PATCH") {
            const denied = requireRole(["owner", "manager", "staff"]);
            if (denied) return denied;
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);
            if (typeof body?.is_read !== "boolean" && body?.is_read !== 0 && body?.is_read !== 1) {
              return json({ ok: false, error: "is_read must be 0, 1, or boolean." }, 400);
            }
            const isRead = body.is_read ? 1 : 0;
            const res = await env.DB.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?")
              .bind(isRead, id)
              .run();
            if (!res.meta?.changes) return json({ ok: false, error: "Message not found." }, 404);
            await logAudit(env, currentUser, "toggle_message_read", `#${id} -> ${isRead}`);
            return json({ ok: true });
          }
          if (request.method === "DELETE") {
            const denied = requireRole(["owner", "manager"]);
            if (denied) return denied;
            const res = await env.DB.prepare("DELETE FROM contact_messages WHERE id = ?").bind(id).run();
            if (!res.meta?.changes) return json({ ok: false, error: "Message not found." }, 404);
            await logAudit(env, currentUser, "delete_message", `#${id}`);
            return json({ ok: true });
          }
          return methodNotAllowed("PATCH, DELETE");
        }

        // Reviews (Owner/Manager/Staff approve/unpublish; Owner/Manager delete)
        if (pathname === "/api/admin/reviews") {
          const denied = requireRole(["owner", "manager", "staff"]);
          if (denied) return denied;
          if (request.method !== "GET") return methodNotAllowed("GET");
          const { limit, offset } = parsePagination(url, 100, 200);
          const [{ results }, countRow] = await Promise.all([
            env.DB.prepare(
              "SELECT id, name, rating, comment, status, created_at FROM reviews ORDER BY id DESC LIMIT ? OFFSET ?"
            )
              .bind(limit, offset)
              .all(),
            env.DB.prepare("SELECT COUNT(*) AS total FROM reviews").first()
          ]);
          return json({ ok: true, reviews: results, total: countRow?.total ?? results.length });
        }

        const revMatch = pathname.match(/^\/api\/admin\/reviews\/(\d+)$/);
        if (revMatch) {
          const id = Number(revMatch[1]);
          if (request.method === "PATCH") {
            const denied = requireRole(["owner", "manager", "staff"]);
            if (denied) return denied;
            const { tooLarge, data: body } = await readJsonBody(request);
            if (tooLarge) return json({ ok: false, error: "Payload too large." }, 413);
            if (body?.status !== "approved" && body?.status !== "pending") {
              return json({ ok: false, error: "Status must be 'approved' or 'pending'." }, 400);
            }
            const res = await env.DB.prepare("UPDATE reviews SET status = ? WHERE id = ?")
              .bind(body.status, id)
              .run();
            if (!res.meta?.changes) return json({ ok: false, error: "Review not found." }, 404);
            await logAudit(env, currentUser, "moderate_review", `#${id} -> ${body.status}`);
            return json({ ok: true });
          }
          if (request.method === "DELETE") {
            const denied = requireRole(["owner", "manager"]);
            if (denied) return denied;
            const res = await env.DB.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
            if (!res.meta?.changes) return json({ ok: false, error: "Review not found." }, 404);
            await logAudit(env, currentUser, "delete_review", `#${id}`);
            return json({ ok: true });
          }
          return methodNotAllowed("PATCH, DELETE");
        }

        // Subscribers (Owner/Manager/Staff view; Owner/Manager delete)
        if (pathname === "/api/admin/subscribers") {
          const denied = requireRole(["owner", "manager", "staff"]);
          if (denied) return denied;
          if (request.method !== "GET") return methodNotAllowed("GET");
          const { limit, offset } = parsePagination(url, 100, 200);
          const [{ results }, countRow] = await Promise.all([
            env.DB.prepare(
              "SELECT id, email, created_at FROM newsletter_subscribers ORDER BY id DESC LIMIT ? OFFSET ?"
            )
              .bind(limit, offset)
              .all(),
            env.DB.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").first()
          ]);
          return json({ ok: true, subscribers: results, total: countRow?.total ?? results.length });
        }

        const subMatch = pathname.match(/^\/api\/admin\/subscribers\/(\d+)$/);
        if (subMatch) {
          const denied = requireRole(["owner", "manager"]);
          if (denied) return denied;
          if (request.method !== "DELETE") return methodNotAllowed("DELETE");
          const id = Number(subMatch[1]);
          const res = await env.DB.prepare("DELETE FROM newsletter_subscribers WHERE id = ?").bind(id).run();
          if (!res.meta?.changes) return json({ ok: false, error: "Subscriber not found." }, 404);
          await logAudit(env, currentUser, "delete_subscriber", `#${id}`);
          return json({ ok: true });
        }

        return json({ ok: false, error: "Not found" }, 404);
      }

      return json({ ok: false, error: "Not found" }, 404);
    } catch (err) {
      console.error("API error:", err);
      return json({ ok: false, error: "Internal server error." }, 500);
    }
  }
};
