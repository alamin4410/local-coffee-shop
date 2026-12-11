const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function isAuthorized(request, env) {
  const expected = env.ADMIN_PASSWORD || "admin123";
  const auth = request.headers.get("Authorization") || "";
  return auth === `Bearer ${expected}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // Public: Submit contact message
    if (pathname === "/api/contact" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body || !body.name?.trim() || !body.email?.trim() || !body.subject?.trim() || !body.message?.trim()) {
        return json({ ok: false, error: "All fields are required." }, 400);
      }

      await env.DB.prepare(
        "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)"
      )
        .bind(body.name.trim(), body.email.trim(), body.subject.trim(), body.message.trim())
        .run();

      return json({
        ok: true,
        message: "Thank you! Your message has been received by our team."
      });
    }

    // Public: List approved reviews
    if (pathname === "/api/reviews" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, name, rating, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY id DESC"
      ).all();
      return json({ ok: true, reviews: results });
    }

    // Public: Submit a review (saved as pending for admin approval)
    if (pathname === "/api/reviews" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      const rating = Number(body?.rating);
      if (!body || !body.name?.trim() || !body.comment?.trim() || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return json({ ok: false, error: "Name, rating (1-5), and review are required." }, 400);
      }

      await env.DB.prepare(
        "INSERT INTO reviews (name, rating, comment, status) VALUES (?, ?, ?, 'pending')"
      )
        .bind(body.name.trim(), rating, body.comment.trim())
        .run();

      return json({
        ok: true,
        message: "Thank you! Your review has been received and will be published after admin approval."
      });
    }

    // Admin routes
    if (pathname.startsWith("/api/admin/")) {
      if (!isAuthorized(request, env)) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }

      if (pathname === "/api/admin/messages" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages ORDER BY id DESC"
        ).all();
        return json({ ok: true, messages: results });
      }

      const msgMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
      if (msgMatch) {
        const id = Number(msgMatch[1]);
        if (request.method === "PATCH") {
          const body = await request.json().catch(() => ({}));
          const isRead = body.is_read ? 1 : 0;
          await env.DB.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?")
            .bind(isRead, id)
            .run();
          return json({ ok: true });
        }
        if (request.method === "DELETE") {
          await env.DB.prepare("DELETE FROM contact_messages WHERE id = ?").bind(id).run();
          return json({ ok: true });
        }
      }

      if (pathname === "/api/admin/reviews" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, name, rating, comment, status, created_at FROM reviews ORDER BY id DESC"
        ).all();
        return json({ ok: true, reviews: results });
      }

      const revMatch = pathname.match(/^\/api\/admin\/reviews\/(\d+)$/);
      if (revMatch) {
        const id = Number(revMatch[1]);
        if (request.method === "PATCH") {
          const body = await request.json().catch(() => ({}));
          const status = body.status === "approved" ? "approved" : "pending";
          await env.DB.prepare("UPDATE reviews SET status = ? WHERE id = ?")
            .bind(status, id)
            .run();
          return json({ ok: true });
        }
        if (request.method === "DELETE") {
          await env.DB.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
          return json({ ok: true });
        }
      }

      return json({ ok: false, error: "Not found" }, 404);
    }

    // Static assets fallback
    return env.ASSETS.fetch(request);
  }
};
