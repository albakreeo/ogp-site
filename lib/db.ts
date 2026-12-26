// Server-only Postgres access. The database is Neon from the Vercel Marketplace
// (free tier): connecting it to the project injects DATABASE_URL automatically.
import { Pool } from "pg";
import { PAGES_CONTENT_SCHEMA, PAGES_OG_SCHEMA, PAGES_SCHEMA } from "./pages/schema";
import { ARTICLES_SCHEMA, BLOG_SCHEMA } from "./blog/schema";
import { VISITS_SCHEMA } from "./visits-schema";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const isDbConfigured = Boolean(url);

const SCHEMA = `
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  site text,
  need text,
  lang text,
  status text not null default 'new',
  note text,
  tags text[] not null default '{}',
  cta_source text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  gclid text,
  gbraid text,
  wbraid text,
  fbclid text,
  campaign_id text,
  adgroup_id text,
  keyword text,
  landing_page text,
  referrer text,
  ip text,
  user_agent text,
  consent_at timestamptz
);
alter table leads add column if not exists consent_at timestamptz;
alter table leads add column if not exists email text;
create index if not exists leads_created_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);
create table if not exists site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
`;

let pool: Pool | undefined;
let ready: Promise<void> | undefined;

function getPool(): Pool {
  if (!url) throw new Error("DATABASE_URL is not configured");
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
    });
  }
  return pool;
}

/** Serialises table creation (pg_advisory_xact_lock id). */
const SCHEMA_LOCK = 902400;

/**
 * Creates the tables. Several processes may do it at once (the build renders pages in parallel workers), and two
 * `create table if not exists` running together can still fail in Postgres, so they take turns behind a lock.
 */
async function createTables(p: Pool): Promise<void> {
  const c = await p.connect();
  try {
    await c.query("begin");
    await c.query("select pg_advisory_xact_lock($1)", [SCHEMA_LOCK]);
    await c.query(SCHEMA + PAGES_SCHEMA + PAGES_OG_SCHEMA + PAGES_CONTENT_SCHEMA + BLOG_SCHEMA + ARTICLES_SCHEMA + VISITS_SCHEMA);
    await c.query("commit");
  } catch (err) {
    await c.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    c.release();
  }
}

/** Returns the pool once the tables exist (created on first use, idempotent). */
export async function db(): Promise<Pool> {
  const p = getPool();
  ready ??= createTables(p).catch((err) => {
    ready = undefined;
    throw err;
  });
  await ready;
  return p;
}
