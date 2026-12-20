// The cookie-free visit counter: who is counted, how a visitor is recognised for one day, and the dashboard numbers.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  conversion,
  countablePath,
  formatRate,
  isBot,
  lastDays,
  makeLimiter,
  riyadhDay,
  sameOrigin,
  visitStats,
  visitorHash,
} from "../lib/visits.ts";

test("riyadhDay is the calendar day in Riyadh (GMT+3, no daylight saving)", () => {
  assert.equal(riyadhDay(new Date("2026-12-20T20:59:59Z")), "2026-12-20");
  assert.equal(riyadhDay(new Date("2026-12-20T21:00:00Z")), "2026-12-21");
  assert.equal(riyadhDay(new Date("2026-06-30T21:30:00Z")), "2026-07-01");
  assert.match(riyadhDay(), /^\d{4}-\d{2}-\d{2}$/);
});

test("lastDays lists n days ending with the given one, across month and year ends", () => {
  assert.deepEqual(lastDays("2026-03-02", 3), ["2026-02-28", "2026-03-01", "2026-03-02"]);
  assert.deepEqual(lastDays("2027-01-01", 2), ["2026-12-31", "2027-01-01"]);
  assert.equal(lastDays("2026-12-20", 28).length, 28);
});

test("isBot drops crawlers, tools and empty user agents and keeps real browsers", () => {
  const browsers = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0",
  ];
  for (const ua of browsers) assert.equal(isBot(ua), false, ua);
  const bots = [
    "",
    null,
    undefined,
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
    "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "WhatsApp/2.23.20.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
    "curl/8.5.0",
    "python-requests/2.31.0",
    "node-fetch",
    "Vercel-Screenshot/1.0",
    "Mozilla/5.0 (compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)",
  ];
  for (const ua of bots) assert.equal(isBot(ua), true, String(ua));
});

test("visitorHash is a one-way code: stable within a day, different across days, salts and visitors", () => {
  const h = visitorHash("2026-12-20", "salt-1", "203.0.113.7", "UA");
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(h, visitorHash("2026-12-20", "salt-1", "203.0.113.7", "UA"));
  assert.notEqual(h, visitorHash("2026-12-21", "salt-1", "203.0.113.7", "UA"), "a new day, a new code");
  assert.notEqual(h, visitorHash("2026-12-20", "salt-2", "203.0.113.7", "UA"));
  assert.notEqual(h, visitorHash("2026-12-20", "salt-1", "203.0.113.8", "UA"));
  assert.notEqual(h, visitorHash("2026-12-20", "salt-1", "203.0.113.7", "UA2"));
  assert.ok(!h.includes("203.0.113.7"));
  // the parts cannot be shifted into each other
  assert.notEqual(visitorHash("d", "s", "1.2.3.4", "5UA"), visitorHash("d", "s", "1.2.3.45", "UA"));
});

test("countablePath keeps public page paths and drops the admin, the API and junk", () => {
  assert.equal(countablePath("/"), "/");
  assert.equal(countablePath("/en/services/seo"), "/en/services/seo");
  assert.equal(countablePath("/services?x=1#top"), "/services");
  for (const bad of ["/admin", "/admin/leads", "/api/hit", "https://evil.example/", "//evil.example", "", "services", null, 7, {}, `/${"a".repeat(400)}`]) {
    assert.equal(countablePath(bad), null, String(bad).slice(0, 40));
  }
});

test("sameOrigin accepts the site's own pages only", () => {
  const host = "www.ogpdigital.com";
  assert.equal(sameOrigin({ host, origin: "https://www.ogpdigital.com" }), true);
  assert.equal(sameOrigin({ host, secFetchSite: "same-origin" }), true);
  assert.equal(sameOrigin({ host, referer: "https://www.ogpdigital.com/en/services" }), true);
  assert.equal(sameOrigin({ host: "localhost:3000", origin: "http://localhost:3000" }), true);
  assert.equal(sameOrigin({ host, origin: "https://evil.example" }), false);
  assert.equal(sameOrigin({ host, origin: "https://www.ogpdigital.com.evil.example" }), false);
  assert.equal(sameOrigin({ host, secFetchSite: "cross-site", origin: "https://www.ogpdigital.com" }), false);
  assert.equal(sameOrigin({ host, referer: "https://evil.example/?https://www.ogpdigital.com" }), false);
  assert.equal(sameOrigin({ host }), false, "no origin, no referer");
  assert.equal(sameOrigin({ host: null, origin: "https://www.ogpdigital.com" }), false);
  assert.equal(sameOrigin({ host, origin: "null" }), false);
});

test("makeLimiter allows a burst per key and then drops the rest until the window passes", () => {
  let now = 0;
  const limited = makeLimiter(3, 1000, () => now);
  assert.deepEqual([1, 2, 3, 4].map(() => limited("a")), [false, false, false, true]);
  assert.equal(limited("b"), false, "other keys are separate");
  now = 1001;
  assert.equal(limited("a"), false, "the window moved on");
});

test("conversion is leads per visitor, and unknown without visitors", () => {
  assert.equal(conversion(3, 120), 0.025);
  assert.equal(conversion(0, 50), 0);
  assert.equal(conversion(2, 0), null);
  assert.equal(formatRate(0.025), "2.5%");
  assert.equal(formatRate(0.1234), "12.3%");
  assert.equal(formatRate(0), "0%");
  assert.equal(formatRate(null), "—");
});

test("visitStats: today, 7 and 28 days, leads per day and conversion counted only since the first counted day", () => {
  const today = "2026-12-20";
  const visits = [
    { day: "2026-12-20", views: 30, visitors: 10 },
    { day: "2026-12-19", views: 20, visitors: 8 },
    { day: "2026-12-14", views: 12, visitors: 6 }, // inside 7 days (14..20)
    { day: "2026-12-13", views: 50, visitors: 40 }, // outside 7, inside 28
    { day: "2026-11-23", views: 9, visitors: 9 }, // first day of the 28 (23 Nov .. 20 Dec)
    { day: "2026-11-22", views: 99, visitors: 99 }, // outside 28
  ];
  const leadDays = ["2026-12-20", "2026-12-20", "2026-12-15", "2026-12-01", "2026-11-23", "2026-11-22", "2026-10-01"];
  const s = visitStats(visits, leadDays, today, "2026-11-22");
  assert.deepEqual(s.today, { views: 30, visitors: 10, leads: 2 });
  assert.deepEqual({ ...s.d7, conversion: undefined }, { views: 62, visitors: 24, leads: 3, leadsPerDay: 3 / 7, conversion: undefined });
  assert.equal(s.d7.conversion, 3 / 24);
  assert.equal(s.d28.views, 121);
  assert.equal(s.d28.visitors, 73);
  assert.equal(s.d28.leads, 5);
  assert.equal(s.d28.leadsPerDay, 5 / 28);
  assert.equal(s.d28.conversion, 5 / 73);
  assert.equal(s.chart.length, 28);
  assert.deepEqual(s.chart.at(-1), { day: "2026-12-20", n: 10 });
  assert.deepEqual(s.chart[0], { day: "2026-11-23", n: 9 });
  assert.deepEqual(s.chart[1], { day: "2026-11-24", n: 0 });

  // counting started on 19 Dec: the leads from before it do not inflate the conversion
  const late = visitStats(visits.slice(0, 2), leadDays, today, "2026-12-19");
  assert.equal(late.d7.leads, 3, "leads per day still counts every lead");
  assert.equal(late.d7.conversion, 2 / 18);
  assert.equal(late.d28.conversion, 2 / 18);

  // nothing counted yet
  const none = visitStats([], leadDays, today, null);
  assert.equal(none.d7.visitors, 0);
  assert.equal(none.d7.conversion, null);
  assert.equal(none.d28.conversion, null);
});
