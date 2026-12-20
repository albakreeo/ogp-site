import { after, NextResponse } from "next/server";
import { channelOf } from "@/lib/channel";
import { isEmail, isNotifyConfigured, leadRows, NEEDS, sendLeadEmail } from "@/lib/lead-notify";
import { insertLead, isDbConfigured, type NewLead } from "@/lib/leads-store";

export const runtime = "nodejs";

// Best-effort limiter (per server instance): 5 requests per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // Honeypot: real visitors leave this empty. Pretend success so bots move on.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (limited(ip)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(body.name, 120);
  const phone = str(body.phone, 40);
  if (!name || !phone || !/^[+\d][\d\s()+-]{5,}$/.test(phone)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  // Optional: checked only when filled in. Longer than EMAIL_MAX counts as invalid rather than being cut.
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email && !isEmail(email)) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 422 });
  }

  if (body.consent !== true) {
    return NextResponse.json({ ok: false, error: "consent_required" }, { status: 422 });
  }

  const notify = isNotifyConfigured();
  if (!isDbConfigured && !notify) {
    console.error("[lead] Neither DATABASE_URL nor RESEND_API_KEY is set; lead was not stored.");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const needKey = str(body.need, 10);
  const lead: NewLead = {
    name,
    phone,
    email: email || null,
    site: str(body.site, 300) || null,
    need: NEEDS[needKey] ? needKey : null,
    lang: str(body.lang, 2) === "en" ? "en" : "ar",
    cta_source: str(body.cta_source, 80) || null,
    utm_source: str(body.utm_source, 200) || null,
    utm_medium: str(body.utm_medium, 200) || null,
    utm_campaign: str(body.utm_campaign, 200) || null,
    utm_content: str(body.utm_content, 200) || null,
    utm_term: str(body.utm_term, 200) || null,
    gclid: str(body.gclid, 200) || null,
    gbraid: str(body.gbraid, 200) || null,
    wbraid: str(body.wbraid, 200) || null,
    fbclid: str(body.fbclid, 200) || null,
    campaign_id: str(body.campaign_id, 200) || null,
    adgroup_id: str(body.adgroup_id, 200) || null,
    keyword: str(body.keyword, 200) || null,
    landing_page: str(body.landing_page, 500) || null,
    referrer: str(body.referrer, 500) || null,
    ip,
    user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300) || null,
    consent_at: new Date().toISOString(),
  };

  let stored = false;
  let emailed = false;

  // 1. The database is the source of truth.
  if (isDbConfigured) {
    try {
      await insertLead(lead);
      stored = true;
    } catch (err) {
      console.error("[lead] Store failed:", err instanceof Error ? err.message : "unknown");
    }
  }

  // 2. Email notification. With the lead stored it is sent after the answer, so the visitor never waits and a mail
  //    error cannot fail the request. Without a stored copy the email is the only one, so it is sent first.
  if (notify) {
    const rows = leadRows({ ...lead, channel: channelOf(lead) });
    if (stored) after(() => sendLeadEmail(rows, lead));
    else emailed = await sendLeadEmail(rows, lead);
  }

  if (!stored && !emailed) {
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
