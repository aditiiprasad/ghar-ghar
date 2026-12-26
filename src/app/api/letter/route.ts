import { NextResponse } from "next/server";

/**
 * The only server code in the project: turns a letter into an email via Resend.
 * Nothing is stored. The address and key never leave the server.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX = 2000, MIN = 2, MAX_NAME = 40;
const WINDOW = 10 * 60_000, LIMIT = 3;

// Best-effort: each warm server instance keeps its own counts. Good enough to stop casual spam.
const recent = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (hits.length >= LIMIT) { recent.set(ip, hits); return true; }
  hits.push(now);
  recent.set(ip, hits);
  return false;
}

const config = () => {
  const key = process.env.RESEND_API_KEY, to = process.env.LETTER_TO_EMAIL;
  return key && to ? { key, to, from: process.env.LETTER_FROM_EMAIL || "ghar ghar <onboarding@resend.dev>" } : null;
};
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** Lets the mailbox say honestly whether it is open. */
export function GET() {
  return NextResponse.json({ open: config() !== null });
}

export async function POST(req: Request) {
  const cfg = config();
  if (!cfg) return fail("not_configured", 503);

  const origin = req.headers.get("origin"), host = req.headers.get("host");
  let sameSite = false;
  try { sameSite = !!origin && new URL(origin).host === host; } catch { /* malformed origin */ }
  if (!sameSite) return fail("forbidden", 403);
  if (Number(req.headers.get("content-length") ?? 0) > 12_000) return fail("too_long", 413);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail("bad_request", 400); }
  if (!body || typeof body !== "object") return fail("bad_request", 400);

  // Bots fill hidden fields and submit instantly. Never answer "ok" here: a person caught by mistake must know it was not sent.
  if (body.website) return fail("rejected", 400);
  if (typeof body.elapsed !== "number" || body.elapsed < 1500) return fail("too_fast", 400);

  const strip = (v: unknown) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim() : "");
  const message = strip(body.message);
  const name = strip(body.name).replace(/\s+/g, " ").slice(0, MAX_NAME);
  if (message.length < MIN) return fail("too_short", 400);
  if (message.length > MAX) return fail("too_long", 400);
  if ((message.match(/https?:\/\//gi) ?? []).length > 3) return fail("too_many_links", 400);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail("slow_down", 429);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: cfg.from,
        to: [cfg.to],
        subject: `A letter from ${name || "someone anonymous"}`,
        // Plain text only: nothing a visitor types is ever rendered as HTML.
        text: `${message}\n\n-- \nFrom: ${name || "anonymous"}\nVia: ${body.via === "phone" ? "the phone" : "the mailbox"} at ghar ghar`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) { console.error("Resend rejected a letter:", res.status, await res.text()); return fail("delivery_failed", 502); }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Letter delivery failed:", e);
    return fail("delivery_failed", 502);
  }
}
