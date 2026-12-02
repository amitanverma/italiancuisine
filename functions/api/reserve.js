/**
 * Cloudflare Pages Function: /api/reserve
 * Supports GET (lookup by ?ref= or slot availability by ?date=&time=),
 * POST (create booking), and DELETE (cancel booking by ?ref=).
 *
 * Persists globally across all browsers & restarts when either:
 *   - Cloudflare KV binding `RESERVATIONS_KV` is configured, OR
 *   - Cloudflare D1 binding `DB` is configured.
 * Falls back cleanly with `persisted: false` when neither binding is attached.
 */

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function isMonday(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  return new Date(`${isoDate}T00:00:00Z`).getUTCDay() === 1;
}

function normalizeRef(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/^REF:\s*/i, "")
    .replace(/\s+/g, "");
  if (/^\d{4}$/.test(cleaned)) return `VA-2026-${cleaned}`;
  if (/^VA2026\d{4}$/.test(cleaned)) return `VA-2026-${cleaned.slice(-4)}`;
  return cleaned;
}

async function ensureD1Table(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS reservations (
        reference TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        guests INTEGER NOT NULL,
        table_id TEXT NOT NULL,
        zone TEXT NOT NULL,
        notes TEXT,
        status TEXT NOT NULL DEFAULT 'Confirmed',
        created_at TEXT NOT NULL
      )`
    )
    .run();
}

function mapD1Row(row) {
  if (!row) return null;
  return {
    reference: row.reference,
    name: row.name,
    contact: row.contact,
    date: row.date,
    time: row.time,
    guests: row.guests,
    tableId: row.table_id,
    zone: row.zone,
    notes: row.notes || "",
    status: row.status || "Confirmed",
  };
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const rawRef = url.searchParams.get("ref");
  const date = (url.searchParams.get("date") || "").trim();
  const time = (url.searchParams.get("time") || "").trim();

  if (env?.DB) {
    try {
      await ensureD1Table(env.DB);
      if (rawRef) {
        const ref = normalizeRef(rawRef);
        const row = await env.DB.prepare("SELECT * FROM reservations WHERE reference = ?")
          .bind(ref)
          .first();
        return jsonResponse({ ok: true, persisted: true, found: Boolean(row), booking: mapD1Row(row) });
      }
      if (date && time) {
        const { results } = await env.DB.prepare(
          "SELECT table_id FROM reservations WHERE date = ? AND time = ? AND status = 'Confirmed'"
        )
          .bind(date, time)
          .all();
        const taken = (results || []).map((r) => r.table_id);
        return jsonResponse({ ok: true, persisted: true, taken });
      }
    } catch {
      return jsonResponse({ ok: false, persisted: false, error: "Database lookup failed." }, 500);
    }
  }

  if (env?.RESERVATIONS_KV) {
    if (rawRef) {
      const ref = normalizeRef(rawRef);
      const booking = await env.RESERVATIONS_KV.get(`ref:${ref}`, { type: "json" });
      return jsonResponse({ ok: true, persisted: true, found: Boolean(booking), booking: booking || null });
    }
    if (date && time) {
      const taken = (await env.RESERVATIONS_KV.get(`slot:${date}|${time}`, { type: "json" })) || [];
      return jsonResponse({ ok: true, persisted: true, taken });
    }
  }

  return jsonResponse({ ok: true, persisted: false, found: false, taken: [] });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
  }

  const name = String(payload?.name || "").trim();
  const contact = String(payload?.contact || "").trim();
  const date = String(payload?.date || "").trim();
  const time = String(payload?.time || "").trim();
  const tableId = String(payload?.tableId || "").trim();
  const zone = String(payload?.zone || "").trim();
  const notes = String(payload?.notes || "").trim();
  const guests = Number(payload?.guests || 0);

  if (!name || !contact || !date || !time || !tableId || guests < 1 || guests > 14) {
    return jsonResponse({ ok: false, error: "Missing or invalid reservation fields." }, 400);
  }

  if (isMonday(date)) {
    return jsonResponse({ ok: false, error: "Vai Avanti is closed on Mondays." }, 400);
  }

  const reference = `VA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking = {
    reference,
    name,
    contact,
    date,
    time,
    guests,
    tableId,
    zone,
    notes,
    status: "Confirmed",
  };
  let persisted = false;

  if (env?.DB) {
    await ensureD1Table(env.DB);
    const conflict = await env.DB.prepare(
      "SELECT reference FROM reservations WHERE date = ? AND time = ? AND table_id = ? AND status = 'Confirmed'"
    )
      .bind(date, time, tableId)
      .first();
    if (conflict) {
      return jsonResponse(
        { ok: false, error: `Table ${tableId} is already reserved for ${date} at ${time}.` },
        409
      );
    }
    await env.DB.prepare(
      `INSERT INTO reservations (reference, name, contact, date, time, guests, table_id, zone, notes, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)`
    )
      .bind(reference, name, contact, date, time, guests, tableId, zone, notes, new Date().toISOString())
      .run();
    persisted = true;
  } else if (env?.RESERVATIONS_KV) {
    const slotKey = `slot:${date}|${time}`;
    const existing = (await env.RESERVATIONS_KV.get(slotKey, { type: "json" })) || [];
    if (existing.includes(tableId)) {
      return jsonResponse(
        { ok: false, error: `Table ${tableId} is already reserved for ${date} at ${time}.` },
        409
      );
    }
    existing.push(tableId);
    await env.RESERVATIONS_KV.put(slotKey, JSON.stringify(existing));
    await env.RESERVATIONS_KV.put(`ref:${reference}`, JSON.stringify(booking));
    persisted = true;
  }

  let emailSent = false;
  if (env?.RESEND_API_KEY && env?.RESERVE_TO_EMAIL) {
    const fromEmail = env.RESERVE_FROM_EMAIL || "Vai Avanti Reservations <onboarding@resend.dev>";
    const summaryText = [
      `Reference: ${reference}`,
      `Guest: ${name}`,
      `Contact: ${contact}`,
      `Date: ${date}`,
      `Time: ${time}`,
      `Party Size: ${guests}`,
      `Table: ${tableId} (${zone})`,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const resendResp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [env.RESERVE_TO_EMAIL],
          subject: `New Vai Avanti Reservation: ${reference} (${name})`,
          text: summaryText,
        }),
      });
      emailSent = resendResp.ok;
    } catch {
      emailSent = false;
    }
  }

  return jsonResponse({ ok: true, persisted, reference, emailSent, booking });
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const ref = normalizeRef(url.searchParams.get("ref"));
  if (!ref) {
    return jsonResponse({ ok: false, error: "Reference is required." }, 400);
  }

  if (env?.DB) {
    await ensureD1Table(env.DB);
    const existing = await env.DB.prepare("SELECT * FROM reservations WHERE reference = ?")
      .bind(ref)
      .first();
    if (!existing) {
      return jsonResponse({ ok: false, persisted: true, error: "Reservation not found." }, 404);
    }
    await env.DB.prepare("UPDATE reservations SET status = 'Cancelled' WHERE reference = ?")
      .bind(ref)
      .run();
    return jsonResponse({ ok: true, persisted: true, booking: mapD1Row({ ...existing, status: "Cancelled" }) });
  }

  if (env?.RESERVATIONS_KV) {
    const existing = await env.RESERVATIONS_KV.get(`ref:${ref}`, { type: "json" });
    if (!existing) {
      return jsonResponse({ ok: false, persisted: true, error: "Reservation not found." }, 404);
    }
    existing.status = "Cancelled";
    await env.RESERVATIONS_KV.put(`ref:${ref}`, JSON.stringify(existing));

    const slotKey = `slot:${existing.date}|${existing.time}`;
    const taken = (await env.RESERVATIONS_KV.get(slotKey, { type: "json" })) || [];
    const updated = taken.filter((id) => id !== existing.tableId);
    await env.RESERVATIONS_KV.put(slotKey, JSON.stringify(updated));
    return jsonResponse({ ok: true, persisted: true, booking: existing });
  }

  return jsonResponse({ ok: true, persisted: false });
}
