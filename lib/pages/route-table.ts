// The proxy's copy of the changed page URLs and the redirect list. Read from Postgres at most once a minute
// per server instance, so a page view does not query the database, plus at once (at most every 5 seconds) when
// an address comes in that this copy does not know: it may be a URL given to a page moments ago. On a database
// error the last good copy stays in use; with none yet, every request passes through to the page as it is in
// the code.
import { Pool } from "pg";
import { compileRoutes, type CompiledRoutes } from "./rules";
import type { Lang, RouteTable } from "./types";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
// ROUTE_CACHE_MS only shortens it for the local end-to-end check.
const FRESH_MS = Number(process.env.ROUTE_CACHE_MS) || 60_000;
const RETRY_MS = Math.min(15_000, FRESH_MS);
const UNKNOWN_GAP_MS = 5_000;
const EMPTY = compileRoutes({ live: { ar: {}, en: {} }, redirects: {} });

let pool: Pool | undefined;
let current: CompiledRoutes = EMPTY;
let loadedOnce = false;
let loadedAt = 0;
let startedAt = 0;
let loading: Promise<void> | undefined;

async function read(): Promise<RouteTable> {
  pool ??= new Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 3_000, query_timeout: 3_000 });
  const [pages, redirects] = await Promise.all([
    pool.query<{ page_key: string; lang: Lang; path: string }>("select page_key, lang, path from page_translations where path is not null"),
    pool.query<{ from_path: string; to_path: string }>("select from_path, to_path from redirects"),
  ]);
  const live: RouteTable["live"] = { ar: {}, en: {} };
  for (const r of pages.rows) if (r.page_key !== "/") live[r.lang][r.page_key] = r.path;
  return { live, redirects: Object.fromEntries(redirects.rows.map((r) => [r.from_path, r.to_path])) };
}

/** One load at a time; concurrent requests share it. */
function load(): Promise<void> {
  if (loading) return loading;
  startedAt = Date.now();
  loading = read()
    .then((t) => {
      current = compileRoutes(t);
      loadedOnce = true;
      loadedAt = Date.now();
    })
    .catch((err) => {
      // tables not created yet, or the database is unreachable: keep what we have and try again soon
      console.error("[routes] read failed:", err instanceof Error ? err.message : "unknown");
      loadedAt = Date.now() - FRESH_MS + RETRY_MS;
    })
    .finally(() => {
      loading = undefined;
    });
  return loading;
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type Waiter = { waitUntil(promise: Promise<unknown>): void };

/**
 * The compiled route table. `unknown`: the request's path is in no copy of the table and is no page's own route,
 * so read the table again now (at most every 5 seconds) in case that URL was just given to a page.
 * After the first load, a slow database holds a request back by at most a moment; the load then finishes in
 * the background and the last copy is used meanwhile.
 */
export async function routeTable(event?: Waiter, unknown = false): Promise<CompiledRoutes> {
  if (!url) return EMPTY;
  const now = Date.now();
  const stale = now - loadedAt > FRESH_MS;
  const recheck = unknown && now - startedAt > UNKNOWN_GAP_MS;
  if (!stale && !recheck) return current;
  const done = load();
  event?.waitUntil(done);
  await (loadedOnce ? Promise.race([done, pause(recheck ? 1_500 : 300)]) : done);
  return current;
}
