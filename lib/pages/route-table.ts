// The proxy's copy of the changed page URLs and the redirect list. Read from Postgres at most once a minute
// per server instance, so a page view does not query the database. On a database error the last good copy
// stays in use (none at all: every request passes through to the page as it is in the code).
import { Pool } from "pg";
import { compileRoutes, type CompiledRoutes } from "./rules";
import type { Lang, RouteTable } from "./types";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
// ROUTE_CACHE_MS only shortens it for the local end-to-end check.
const FRESH_MS = Number(process.env.ROUTE_CACHE_MS) || 60_000;
const RETRY_MS = Math.min(15_000, FRESH_MS);
const EMPTY = compileRoutes({ live: { ar: {}, en: {} }, redirects: {} });

let pool: Pool | undefined;
let current: CompiledRoutes = EMPTY;
let loadedAt = 0;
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

/** The compiled route table; the first request after it is a minute old reloads it (concurrent requests share the load). */
export async function routeTable(): Promise<CompiledRoutes> {
  if (!url) return EMPTY;
  if (Date.now() - loadedAt > FRESH_MS) {
    loading ??= read()
      .then((t) => {
        current = compileRoutes(t);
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
    await loading;
  }
  return current;
}
