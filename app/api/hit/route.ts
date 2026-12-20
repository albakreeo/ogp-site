import { after } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { countablePath, isBot, makeLimiter, riyadhDay, sameOrigin, visitorHash } from "@/lib/visits";
import { recordHit } from "@/lib/visits-store";

export const runtime = "nodejs";

// A browser that sends more than 60 page views in 10 minutes from one address is not a person reading.
const flood = makeLimiter(60, 10 * 60_000);

/**
 * The cookie-free visit counter: public/site.js sends one beacon per page view. It always answers 204 at once and
 * writes after the answer; bots, other sites, the admin, floods and a site without a database are not counted.
 */
export async function POST(req: Request) {
  const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  if (!isDbConfigured) return done();
  const h = req.headers;
  const ua = h.get("user-agent") ?? "";
  if (isBot(ua)) return done();
  if (!sameOrigin({ host: h.get("x-forwarded-host") ?? h.get("host"), origin: h.get("origin"), referer: h.get("referer"), secFetchSite: h.get("sec-fetch-site") })) {
    return done();
  }
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (flood(ip)) return done();

  let path: string | null = null;
  try {
    path = countablePath(JSON.parse((await req.text()).slice(0, 1000))?.path);
  } catch {}
  if (!path) return done();

  const day = riyadhDay();
  after(async () => {
    try {
      await recordHit(day, (salt) => visitorHash(day, salt, ip, ua));
    } catch (err) {
      console.error("[hit] Count failed:", err instanceof Error ? err.message : "unknown");
    }
  });
  return done();
}
