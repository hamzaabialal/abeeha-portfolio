/* Contact form -> Google Sheet (Vercel serverless function: POST /api/contact)

   Every valid message from the Contact page is appended as a new row to the
   "Abeeha Portfolio - Client Inquiries" spreadsheet:
     Timestamp | Client Name | Email | Service Required | Message
   Rows are only ever appended (INSERT_ROWS), never overwritten.

   Credentials live only in Vercel environment variables (never in the
   browser). See docs/contact-form-setup.md for the one-time setup:
     GOOGLE_SERVICE_ACCOUNT_EMAIL  service account address (…@….iam.gserviceaccount.com)
     GOOGLE_PRIVATE_KEY            its private key ("-----BEGIN PRIVATE KEY-----…")
     GOOGLE_SHEET_ID               id from the sheet URL (/spreadsheets/d/<ID>/edit)
     GOOGLE_SHEET_TAB              optional, tab name (default "Inquiries")
     SHEET_TIMEZONE                optional, IANA zone for Timestamp (default "Asia/Karachi")

   No dependencies: signs the Google OAuth token with Node's crypto. */
const crypto = require("crypto");

const HEADER = ["Timestamp", "Client Name", "Email", "Service Required", "Message"];
const LIMITS = { name: 200, email: 254, service: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort guard against the same message being saved twice (double
// click, retry after a slow network). Lives as long as the function instance.
const recent = new Map();
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

let cachedToken = null; // { token, exp }

function env(name, fallback) {
  const v = process.env[name];
  return v && String(v).trim() ? String(v).trim() : fallback;
}

function config() {
  const email = env("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  let key = env("GOOGLE_PRIVATE_KEY");
  const sheetId = env("GOOGLE_SHEET_ID");
  if (!email || !key || !sheetId) return null;
  // Vercel / .env often store the key with literal "\n".
  key = key.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  return {
    email,
    key,
    sheetId,
    tab: env("GOOGLE_SHEET_TAB", "Inquiries"),
    timeZone: env("SHEET_TIMEZONE", "Asia/Karachi"),
  };
}

function b64url(input) {
  return Buffer.from(input).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function accessToken(cfg) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp - 60 > now) return cachedToken.token;
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: cfg.email,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const sig = crypto.createSign("RSA-SHA256").update(head + "." + claim).sign(cfg.key);
  const jwt = head + "." + claim + "." + b64url(sig);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.access_token) throw new Error("google auth failed: " + r.status + " " + (data.error_description || data.error || ""));
  cachedToken = { token: data.access_token, exp: now + (data.expires_in || 3600) };
  return cachedToken.token;
}

async function sheets(cfg, token, path, opts = {}) {
  const r = await fetch("https://sheets.googleapis.com/v4/spreadsheets/" + encodeURIComponent(cfg.sheetId) + path, {
    ...opts,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error("sheets " + r.status + ": " + ((data.error && data.error.message) || ""));
    err.status = r.status;
    throw err;
  }
  return data;
}

function range(cfg, a1) {
  return encodeURIComponent("'" + cfg.tab.replace(/'/g, "''") + "'!" + a1);
}

// Make sure the tab exists and has the header row (first run only).
let headerReady = false;
async function ensureHeader(cfg, token) {
  if (headerReady) return;
  let first;
  try {
    first = await sheets(cfg, token, "/values/" + range(cfg, "A1:E1"));
  } catch (e) {
    if (e.status !== 400) throw e; // 400 = the tab does not exist yet
    await sheets(cfg, token, ":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title: cfg.tab, gridProperties: { frozenRowCount: 1 } } } }] }),
    });
    first = {};
  }
  if (!first.values || !first.values.length) {
    await sheets(cfg, token, "/values/" + range(cfg, "A1:E1") + "?valueInputOption=RAW", {
      method: "PUT",
      body: JSON.stringify({ values: [HEADER] }),
    });
  }
  headerReady = true;
}

function timestamp(timeZone) {
  try {
    // "2026-12-21 17:45:09" in the chosen zone.
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(new Date());
  } catch (e) {
    return new Date().toISOString();
  }
}

function clean(v, max) {
  return String(v == null ? "" : v).replace(/\r\n?/g, "\n").trim().slice(0, max);
}

function readBody(req) {
  let b = req.body;
  if (b && typeof b === "object" && !Buffer.isBuffer(b)) return b;
  if (Buffer.isBuffer(b)) b = b.toString("utf8");
  if (typeof b !== "string" || !b) return {};
  const type = String(req.headers["content-type"] || "");
  if (type.includes("application/json")) {
    try { return JSON.parse(b); } catch (e) { return {}; }
  }
  return Object.fromEntries(new URLSearchParams(b));
}

// Only accept posts from this site's own pages.
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts / server tools
  try {
    return new URL(origin).host === String(req.headers["x-forwarded-host"] || req.headers.host || "");
  } catch (e) {
    return false;
  }
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, error: "method_not_allowed" });
  }
  if (!sameOrigin(req)) return send(res, 403, { ok: false, error: "forbidden" });

  const body = readBody(req);
  // Hidden field people never fill in; bots do. Pretend it worked.
  if (clean(body.website, 200)) return send(res, 200, { ok: true });

  const data = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    service: clean(body.service, LIMITS.service),
    message: clean(body.message, LIMITS.message),
  };
  const fields = {};
  if (!data.name) fields.name = "Please enter your name.";
  if (!EMAIL_RE.test(data.email)) fields.email = "Please enter a valid email address.";
  if (!data.service) fields.service = "Please choose what you need.";
  if (!data.message) fields.message = "Please write a short message.";
  if (Object.keys(fields).length) return send(res, 400, { ok: false, error: "invalid", fields });

  const cfg = config();
  if (!cfg) {
    console.error("contact: Google Sheets environment variables are not set");
    return send(res, 503, { ok: false, error: "not_configured" });
  }

  const key = crypto.createHash("sha256").update([data.name, data.email, data.service, data.message].join("\u0000").toLowerCase()).digest("hex");
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > DUPLICATE_WINDOW_MS) recent.delete(k);
  if (recent.has(key)) return send(res, 200, { ok: true, duplicate: true });

  try {
    const token = await accessToken(cfg);
    await ensureHeader(cfg, token);
    // RAW: text is stored exactly as typed, never run as a formula.
    await sheets(cfg, token, "/values/" + range(cfg, "A:E") + ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS", {
      method: "POST",
      body: JSON.stringify({ values: [[timestamp(cfg.timeZone), data.name, data.email, data.service, data.message]] }),
    });
    recent.set(key, now);
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error("contact: could not save to Google Sheets:", e.message);
    return send(res, 502, { ok: false, error: "save_failed" });
  }
};
