// The optional email field and the email that tells the team about a new lead (Resend, free tier).
import assert from "node:assert/strict";
import { test } from "node:test";
import { EMAIL_MAX, isEmail, leadRows, sendLeadEmail } from "../lib/lead-notify.ts";

test("isEmail accepts ordinary addresses and rejects the rest", () => {
  for (const ok of ["sara@example.com", "a.b+tag@mail.example.sa", "x@sub.domain.co", "omar_1@ogpdigital.com", "سارة@مثال.السعودية"]) {
    assert.equal(isEmail(ok), true, ok);
  }
  for (const bad of ["", "sara", "sara@", "@example.com", "sara@example", "sara@example.c", "sara @example.com", "sara@exa mple.com",
    "a@b@c.com", "Sara <sara@example.com>", "sara@example.com,other@example.com", "sara@.com", "sara@example..com", 'x"y@example.com',
    // a mailto link in the admin must not pick up extra recipients or a body from the address
    "x?bcc=me%40evil.example&body=hi@b.co", "a&b@example.com", "a#b@example.com", "a%40b@example.com"]) {
    assert.equal(isEmail(bad), false, bad);
  }
  const local = "a".repeat(EMAIL_MAX - "@example.com".length);
  assert.equal(isEmail(`${local}@example.com`), true, "exactly the limit");
  assert.equal(isEmail(`a${local}@example.com`), false, "one character over the limit");
});

const lead = {
  name: "Sara",
  phone: "+966 55 123 4567",
  email: "sara@example.com",
  site: "example.sa",
  need: "ads",
  lang: "en",
  channel: "Google Ads",
  cta_source: "hero",
  utm_source: "google",
  utm_medium: "cpc",
  utm_campaign: "riyadh",
  keyword: null,
  utm_term: "seo agency",
  landing_page: "https://www.ogpdigital.com/en",
  referrer: null,
};

test("the notification lists the email right after the phone, and a dash when there is none", () => {
  const rows = leadRows(lead);
  assert.deepEqual(rows.slice(0, 4), [["Name", "Sara"], ["Phone / WhatsApp", "+966 55 123 4567"], ["Email", "sara@example.com"], ["Website / store", "example.sa"]]);
  assert.deepEqual(Object.fromEntries(rows).Needs, "Ads and marketing / إعلانات وتسويق");
  assert.deepEqual(Object.fromEntries(rows).Keyword, "seo agency");
  assert.deepEqual(Object.fromEntries(leadRows({ ...lead, email: null })).Email, "—");
});

/** A fake fetch that records the request and answers like Resend. */
function fakeFetch(status = 200, body = '{"id":"1"}') {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return new Response(body, { status });
  };
  return Object.assign(fn, { calls });
}

const ENV = { RESEND_API_KEY: "re_test_secret_value", LEAD_TO_EMAIL: "team@example.com", LEAD_FROM_EMAIL: "OGP Website <noreply@example.com>" };

/** Runs fn with console.error captured, so a test can check what reaches the logs. */
async function logsOf(fn) {
  const lines = [];
  const orig = console.error;
  console.error = (...a) => lines.push(a.map(String).join(" "));
  try {
    return { result: await fn(), logs: lines.join("\n") };
  } finally {
    console.error = orig;
  }
}

test("sendLeadEmail posts to Resend with reply-to set to the visitor's email", async () => {
  const f = fakeFetch();
  assert.equal(await sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: f }), true);
  assert.equal(f.calls.length, 1);
  const { url, init, body } = f.calls[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(init.headers.Authorization, "Bearer re_test_secret_value");
  assert.ok(init.signal instanceof AbortSignal, "the request has a timeout");
  assert.deepEqual(body.to, ["team@example.com"]);
  assert.equal(body.from, "OGP Website <noreply@example.com>");
  assert.equal(body.reply_to, "sara@example.com");
  assert.equal(body.subject, "New audit request: Sara");
  assert.match(body.text, /^Email: sara@example\.com$/m);
  assert.match(body.html, /<td><b>Email<\/b><\/td><td>sara@example\.com<\/td>/);
});

test("without an email there is no reply-to, and the defaults apply when only the key is set", async () => {
  const f = fakeFetch();
  await sendLeadEmail(leadRows({ ...lead, email: null }), { ...lead, email: null }, { env: { RESEND_API_KEY: "k" }, fetchImpl: f });
  assert.equal("reply_to" in f.calls[0].body, false);
  assert.deepEqual(f.calls[0].body.to, ["info@ogpdigital.com"]);
  assert.equal(f.calls[0].body.from, "OGP Website <onboarding@resend.dev>");
});

test("HTML in a lead is escaped in the email", async () => {
  const f = fakeFetch();
  const evil = { ...lead, name: '<img src=x onerror="1">' };
  await sendLeadEmail(leadRows(evil), evil, { env: ENV, fetchImpl: f });
  assert.doesNotMatch(f.calls[0].body.html, /<img/);
  assert.match(f.calls[0].body.html, /&lt;img src=x onerror=&quot;1&quot;&gt;/);
});

test("no key: nothing is sent", async () => {
  const f = fakeFetch();
  assert.equal(await sendLeadEmail(leadRows(lead), lead, { env: {}, fetchImpl: f }), false);
  assert.equal(f.calls.length, 0);
});

test("a Resend error returns false and logs the status, never the key", async () => {
  const f = fakeFetch(403, '{"message":"The domain is not verified"}');
  const { result, logs } = await logsOf(() => sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: f }));
  assert.equal(result, false);
  assert.match(logs, /403/);
  assert.match(logs, /not verified/);
  assert.doesNotMatch(logs, /re_test_secret_value/);
});

test("when Resend refuses the reply-to address, the email goes again without it (it may be the only copy)", async () => {
  const calls = [];
  const f = async (_url, init) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    return body.reply_to ? new Response('{"name":"validation_error","message":"Invalid reply_to"}', { status: 422 }) : new Response('{"id":"2"}');
  };
  const { result } = await logsOf(() => sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: f }));
  assert.equal(result, true);
  assert.deepEqual(calls.map((c) => "reply_to" in c), [true, false]);
  assert.match(calls[1].text, /^Email: sara@example\.com$/m, "the address is still in the email");

  // other failures are not retried: a bad key or sender fails the same way twice
  const f403 = fakeFetch(403, "{}");
  await logsOf(() => sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: f403 }));
  assert.equal(f403.calls.length, 1);
});

test("a network error or a timeout returns false instead of throwing", async () => {
  const down = async () => {
    throw new Error("getaddrinfo ENOTFOUND api.resend.com");
  };
  const r1 = await logsOf(() => sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: down }));
  assert.equal(r1.result, false);
  assert.match(r1.logs, /ENOTFOUND/);

  // never answers: only the timeout ends it
  const hang = (_url, init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason)));
  const started = Date.now();
  const keepAlive = setTimeout(() => {}, 5000); // the timeout's own timer does not keep node running, a server does
  const r2 = await logsOf(() => sendLeadEmail(leadRows(lead), lead, { env: ENV, fetchImpl: hang, timeoutMs: 50 }));
  clearTimeout(keepAlive);
  assert.equal(r2.result, false);
  assert.ok(Date.now() - started < 2000, "gave up at the timeout");
  assert.doesNotMatch(r2.logs, /re_test_secret_value/);
});
