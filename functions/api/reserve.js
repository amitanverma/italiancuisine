/**
 * Cloudflare Pages Function: POST /api/reserve
 * Validates a Vai Avanti table reservation and optionally sends confirmation
 * email via Resend when RESEND_API_KEY and RESERVE_TO_EMAIL are configured.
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

  return jsonResponse({
    ok: true,
    reference,
    emailSent,
    booking: { name, contact, date, time, guests, tableId, zone, notes },
  });
}
