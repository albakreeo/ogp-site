// The email that tells the team about a new lead, sent through Resend (free tier, 3,000 emails a month).
// No runtime imports, so test/lead-notify.test.mjs can load it directly with node --test.

/** Longest email address the form accepts. */
export const EMAIL_MAX = 200;

// local@domain.tld: no spaces, quotes, brackets, commas or a second @, so it is one plain address and can be the reply-to;
// no ? & % # either, so a mailto: link made from it cannot carry extra recipients or a body.
const PART = `[^\\s@<>()\\[\\]\\\\,;:"?&%#]`;
const LABEL = `[^\\s@<>()\\[\\]\\\\,;:".]`;
const EMAIL = new RegExp(`^${PART}+@${LABEL}+(?:\\.${LABEL}+)*\\.${LABEL}{2,}$`, "u");

/** True for one plain email address of at most EMAIL_MAX characters. */
export const isEmail = (s: string): boolean => s.length <= EMAIL_MAX && EMAIL.test(s);

export const NEEDS: Record<string, string> = {
  ads: "Ads and marketing / إعلانات وتسويق",
  web: "Website or app / موقع أو تطبيق",
  both: "Both / كلاهما",
};

/** What the notification shows about a lead (the fields of NewLead it uses, plus the derived channel). */
export type LeadForEmail = {
  name: string;
  phone: string;
  email: string | null;
  site: string | null;
  need: string | null;
  lang: string | null;
  channel: string;
  cta_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  keyword: string | null;
  utm_term: string | null;
  landing_page: string | null;
  referrer: string | null;
};

export function leadRows(lead: LeadForEmail): [string, string][] {
  return [
    ["Name", lead.name],
    ["Phone / WhatsApp", lead.phone],
    ["Email", lead.email ?? "—"],
    ["Website / store", lead.site ?? "—"],
    ["Needs", lead.need ? (NEEDS[lead.need] ?? lead.need) : "—"],
    ["Page language", lead.lang === "en" ? "EN" : "AR"],
    ["Channel", lead.channel],
    ["Form opened from", lead.cta_source ?? "—"],
    ["UTM source / medium", [lead.utm_source, lead.utm_medium].filter(Boolean).join(" / ") || "—"],
    ["UTM campaign", lead.utm_campaign ?? "—"],
    ["Keyword", lead.keyword ?? lead.utm_term ?? "—"],
    ["Landing page", lead.landing_page ?? "—"],
    ["Referrer", lead.referrer ?? "—"],
  ];
}

type Env = Record<string, string | undefined>;

/** Whether notifications can be sent: the Resend key is set (its value is never shown or logged). */
export const isNotifyConfigured = (env: Env = process.env): boolean => Boolean(env.RESEND_API_KEY);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const reason = (err: unknown) => (err instanceof Error ? `${err.name}: ${err.message}` : "unknown");

/**
 * Sends the notification. Never throws: a missing key, a Resend error, a network error or the timeout returns
 * false and logs the cause (never the key), so a mail problem cannot fail or lose a lead.
 */
export async function sendLeadEmail(
  rows: [string, string][],
  lead: { name: string; email: string | null },
  { env = process.env, fetchImpl = fetch, timeoutMs = 8000 }: { env?: Env; fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<boolean> {
  const key = env.RESEND_API_KEY;
  if (!key) return false;
  const html =
    `<h2>New free-audit request</h2><table cellpadding="6">` +
    rows.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join("") +
    `</table>`;
  const payload = {
    from: env.LEAD_FROM_EMAIL || "OGP Website <onboarding@resend.dev>",
    to: [env.LEAD_TO_EMAIL || "info@ogpdigital.com"],
    subject: `New audit request: ${lead.name}`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    // "Reply" in the mail app answers the visitor directly
    ...(lead.email ? { reply_to: lead.email } : {}),
  };
  const post = (body: object) =>
    fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  try {
    let res = await post(payload);
    if (!res.ok) console.error("[lead] Resend error", res.status, (await res.text().catch(() => "")).slice(0, 300));
    // Resend refused the request (400/422): the visitor's address as reply-to is the likely cause, and without a
    // stored copy this email is the only one, so it goes again without it (the address is still in the text)
    if ((res.status === 400 || res.status === 422) && "reply_to" in payload) {
      const { reply_to: _drop, ...plain } = payload;
      res = await post(plain);
      if (!res.ok) console.error("[lead] Resend error without reply-to", res.status, (await res.text().catch(() => "")).slice(0, 300));
    }
    return res.ok;
  } catch (err) {
    console.error("[lead] Email failed:", reason(err));
    return false;
  }
}
