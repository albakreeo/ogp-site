// The cookie-free visit counter: who is counted, how one visitor is recognised for one day, and the dashboard numbers.
// Only node:crypto at run time, so test/visits.test.mjs can load it directly with node --test.
// The database side is lib/visits-store.ts, the tables are lib/visits-schema.ts.
import { createHash } from "node:crypto";

/** Days are Riyadh calendar days, like the rest of the dashboard (GMT+3 all year). */
export const VISIT_TZ = "Asia/Riyadh";
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: VISIT_TZ }); // YYYY-MM-DD

export const riyadhDay = (d: Date = new Date()): string => dayFormat.format(d);

/** The n calendar days that end with `day` (YYYY-MM-DD), oldest first. */
export function lastDays(day: string, n: number): string[] {
  const end = Date.parse(`${day}T00:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(end - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

// Crawlers, link previews, monitors, headless browsers and HTTP libraries. Real browsers never send these words.
const BOT =
  /bot\b|bot\/|crawl|spider|slurp|scrape|fetch|preview|externalhit|facebookcatalog|whatsapp|telegram|discord|skype|slack|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python|java\/|okhttp|go-http|axios|node|undici|httpclient|libwww|perl|ruby|php|postman|insomnia|screenshot|phantom|selenium|puppeteer|playwright|bytespider|petalbot|yandex|baidu|semrush|ahrefs|mj12|dotbot|gptbot|chatgpt|claude|anthropic|perplexity|ccbot|cohere|diffbot|amazonbot|applebot|google-inspectiontool|feed|rss/i;

/** True for requests that are not a person in a browser, including an empty user agent. */
export const isBot = (ua: string | null | undefined): boolean => !ua || ua.length < 10 || BOT.test(ua);

/**
 * A one-way code for "this browser on this day": sha256 of the day, the secret salt, the IP and the user agent.
 * The IP itself is never stored, and the code changes every day, so visitors cannot be followed from day to day.
 */
export const visitorHash = (day: string, salt: string, ip: string, ua: string): string =>
  createHash("sha256").update(JSON.stringify([day, salt, ip, ua])).digest("hex");

/** The page path a beacon reports, or null when it should not be counted (the admin, the API, anything odd). */
export function countablePath(p: unknown): string | null {
  if (typeof p !== "string" || !p.startsWith("/") || p.startsWith("//") || p.length > 300) return null;
  const path = p.split(/[?#]/)[0];
  if (/^\/(admin|api)(\/|$)/.test(path)) return null;
  return path;
}

const hostOf = (u: string | null | undefined): string | null => {
  if (!u) return null;
  try {
    return new URL(u).host;
  } catch {
    return null;
  }
};

/** True when the beacon came from a page of this site (other sites cannot add views). */
export function sameOrigin(h: { host: string | null; origin?: string | null; referer?: string | null; secFetchSite?: string | null }): boolean {
  if (!h.host) return false;
  if (h.secFetchSite) return h.secFetchSite === "same-origin";
  if (h.origin) return hostOf(h.origin) === h.host;
  return hostOf(h.referer) === h.host;
}

/** Best-effort limiter per server instance: at most `max` calls per key in `windowMs`. Returns true when over. */
export function makeLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  const seen = new Map<string, number[]>();
  return (key: string): boolean => {
    const t = now();
    const recent = (seen.get(key) ?? []).filter((x) => t - x < windowMs);
    recent.push(t);
    seen.set(key, recent);
    if (seen.size > 5000) for (const [k, v] of seen) if (t - v[v.length - 1] >= windowMs) seen.delete(k);
    return recent.length > max;
  };
}

/** Leads per visitor, or null when there were no visitors to compare with. */
export const conversion = (leads: number, visitors: number): number | null => (visitors > 0 ? leads / visitors : null);

export const formatRate = (r: number | null): string =>
  r === null ? "—" : `${Math.round(r * 1000) / 10}%`;

export type DayCount = { day: string; views: number; visitors: number };
type Window = { views: number; visitors: number; leads: number; leadsPerDay: number; conversion: number | null };

/**
 * The dashboard numbers. A visitor is counted once per day, so the 7- and 28-day visitors are the sum of the daily
 * counts. Conversion compares only days since counting began (`firstDay`), so older leads do not inflate it.
 */
export function visitStats(visits: DayCount[], leadDays: string[], today: string, firstDay: string | null) {
  const byDay = new Map(visits.map((v) => [v.day, v]));
  const leadsOn = new Map<string, number>();
  for (const d of leadDays) leadsOn.set(d, (leadsOn.get(d) ?? 0) + 1);

  const window = (n: number): Window => {
    const days = lastDays(today, n);
    const counted = firstDay ? days.filter((d) => d >= firstDay) : [];
    const sum = (list: string[], f: (d: string) => number) => list.reduce((s, d) => s + f(d), 0);
    const visitors = sum(days, (d) => byDay.get(d)?.visitors ?? 0);
    const leads = sum(days, (d) => leadsOn.get(d) ?? 0);
    return {
      views: sum(days, (d) => byDay.get(d)?.views ?? 0),
      visitors,
      leads,
      leadsPerDay: leads / n,
      conversion: conversion(sum(counted, (d) => leadsOn.get(d) ?? 0), sum(counted, (d) => byDay.get(d)?.visitors ?? 0)),
    };
  };

  return {
    today: { views: byDay.get(today)?.views ?? 0, visitors: byDay.get(today)?.visitors ?? 0, leads: leadsOn.get(today) ?? 0 },
    d7: window(7),
    d28: window(28),
    chart: lastDays(today, 28).map((day) => ({ day, n: byDay.get(day)?.visitors ?? 0 })),
  };
}
