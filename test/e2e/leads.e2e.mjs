// End-to-end check of the optional email field and the visit counter on the local stack (PGlite + `next start`, see
// stack.mjs), with fetch only. Not part of `node --test test/*.test.mjs`. Run after `npm run build`:
//   node --test test/e2e/leads.e2e.mjs
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ADMIN, startStack } from "./stack.mjs";

let stack;
before(async () => {
  stack = await startStack();
});
after(() => stack?.stop());

const AUTH = { authorization: `Basic ${Buffer.from(`${ADMIN.username}:${ADMIN.password}`).toString("base64")}` };
const admin = async (p) => (await fetch(stack.base + p, { headers: AUTH })).text();
let ipN = 0;
const lead = (body) =>
  fetch(`${stack.base}/api/lead`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `198.51.100.${++ipN}` },
    body: JSON.stringify({ name: "Sara Test", phone: "+966 55 123 4567", consent: true, lang: "en", need: "ads", ...body }),
  });
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const hit = (path, { ua = CHROME, ip = "203.0.113.5", origin = stack.base } = {}) =>
  fetch(`${stack.base}/api/hit`, {
    method: "POST",
    headers: { "content-type": "text/plain;charset=UTF-8", "user-agent": ua, "x-forwarded-for": ip, ...(origin ? { origin } : {}) },
    body: JSON.stringify({ path }),
  });
/** The writes happen after the 204 answer, so the test waits for them. */
async function until(check, what) {
  for (let i = 0; i < 50; i++) {
    if (await check()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail(`timed out waiting for ${what}`);
}
const today = async () => (await stack.sql("select views, visitors from visits_daily where day = (now() at time zone 'Asia/Riyadh')::date")).rows[0] ?? { views: 0, visitors: 0 };

test("a lead with an email is stored, listed in /admin/leads with a mailto link, found by search and exported", async () => {
  const res = await lead({ name: "Email Lead", email: "  sara.e2e@example.com  " });
  assert.equal(res.status, 200, await res.clone().text());
  const row = (await stack.sql("select email from leads where name = 'Email Lead'")).rows[0];
  assert.equal(row.email, "sara.e2e@example.com", "trimmed");

  const list = await admin("/admin/leads");
  assert.match(list, /href="mailto:sara\.e2e@example\.com"/);
  assert.match(await admin("/admin/leads?q=e2e%40example"), /Email Lead/, "search covers the email");

  const csv = (await admin("/admin/leads/export")).replace(/^\uFEFF/, "").split("\r\n");
  const cols = csv[0].split(",");
  assert.equal(cols[cols.indexOf("phone") + 1], "email");
  const line = csv.find((l) => l.includes('"Email Lead"'));
  assert.equal(line.split(",")[cols.indexOf("email")], '"sara.e2e@example.com"');
});

test("the email stays optional, and a bad one is refused with its own error", async () => {
  assert.equal((await lead({ name: "No Email" })).status, 200);
  assert.equal((await stack.sql("select email from leads where name = 'No Email'")).rows[0].email, null);
  for (const email of ["sara@example", "not an email", `${"a".repeat(200)}@example.com`]) {
    const res = await lead({ name: "Bad Email", email });
    assert.equal(res.status, 422, email);
    assert.deepEqual(await res.json(), { ok: false, error: "invalid_email" });
  }
  assert.equal((await stack.sql("select count(*)::int as n from leads where name = 'Bad Email'")).rows[0].n, 0);
});

test("two page views from the same browser count 2 views and 1 visitor; bots, /admin and other sites do not count", async () => {
  const before = await today();
  for (const p of ["/", "/en/services"]) assert.equal((await hit(p)).status, 204);
  await until(async () => (await today()).views === before.views + 2, "two views");
  assert.equal((await today()).visitors, before.visitors + 1);

  const ignored = [
    hit("/", { ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }),
    hit("/", { ua: "" }),
    hit("/admin/leads"),
    hit("/", { origin: "https://evil.example" }),
    hit("/", { origin: null }),
  ];
  for (const r of await Promise.all(ignored)) assert.equal(r.status, 204, "always answers 204 at once");
  // a counted hit afterwards proves the ignored ones had time to be written if they were going to be
  assert.equal((await hit("/", { ip: "203.0.113.6" })).status, 204);
  await until(async () => (await today()).views === before.views + 3, "the control view");
  assert.equal((await today()).visitors, before.visitors + 2);

  const hashes = (await stack.sql("select hash from visitor_hashes")).rows.map((r) => r.hash);
  assert.ok(hashes.every((h) => /^[0-9a-f]{64}$/.test(h)) && !hashes.some((h) => h.includes("203.0.113")), "no raw IP stored");
  const salt = (await stack.sql("select value from site_settings where key = 'visits.salt'")).rows[0]?.value ?? "";
  assert.ok(salt.length >= 32, "a random salt is kept in site_settings");
});

test("a flood from one address is cut off", async () => {
  const before = await today();
  for (let i = 0; i < 80; i++) await hit("/", { ip: "203.0.113.99" });
  await until(async () => (await today()).views >= before.views + 60, "the allowed views");
  await new Promise((r) => setTimeout(r, 500));
  assert.equal((await today()).views, before.views + 60);
});

test("the dashboard shows the visits block, conversion and the notification status", async () => {
  const html = await admin("/admin");
  assert.match(html, /Visits/);
  assert.match(html, /Visitors today/);
  assert.match(html, /Conversion/);
  assert.match(html, /Counting since \d{1,2} [A-Z][a-z]{2} \d{4}/);
  assert.doesNotMatch(html, /Website visits are not counted/);
  assert.match(html, /Email notifications: <b[^>]*>off<\/b>/, "RESEND_API_KEY is empty on the local stack");
});

test("the site's own script sends the beacon after load and skips automated browsers", async () => {
  const js = await (await fetch(`${stack.base}/site.js`)).text();
  assert.match(js, /navigator\.sendBeacon\('\/api\/hit'/);
  assert.match(js, /navigator\.webdriver/);
});
