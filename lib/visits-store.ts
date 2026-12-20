// Database side of the visit counter (rules in lib/visits.ts, tables in lib/visits-schema.ts).
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { lastDays, type DayCount } from "./visits";

/** site_settings key of the secret salt in the visitor codes. The page data and /admin/seo leave visits.* keys out. */
export const SALT_KEY = "visits.salt";
/** Visitor codes are kept this many days, then deleted. Only the daily totals stay. */
const KEEP_DAYS = 35;

let salt: Promise<string> | undefined;

/** The salt, created once per database (the first instance to write it wins, the others read the same value). */
function visitSalt(): Promise<string> {
  salt ??= (async () => {
    const pool = await db();
    await pool.query("insert into site_settings (key, value) values ($1, $2) on conflict (key) do nothing", [
      SALT_KEY,
      randomBytes(32).toString("hex"),
    ]);
    const { rows } = await pool.query<{ value: string }>("select value from site_settings where key = $1", [SALT_KEY]);
    return rows[0].value;
  })().catch((err) => {
    salt = undefined;
    throw err;
  });
  return salt;
}

let prunedOn = "";

/** Adds one page view for `day`, and one visitor when the visitor code is new that day. One round trip. */
export async function recordHit(day: string, code: (salt: string) => string): Promise<void> {
  const pool = await db();
  const hash = code(await visitSalt());
  await pool.query(
    `with seen as (insert into visitor_hashes (day, hash) values ($1, $2) on conflict do nothing returning 1)
     insert into visits_daily (day, views, visitors) values ($1, 1, (select count(*) from seen))
     on conflict (day) do update set views = visits_daily.views + 1, visitors = visits_daily.visitors + excluded.visitors`,
    [day, hash],
  );
  if (prunedOn !== day) {
    prunedOn = day;
    await pool.query(`delete from visitor_hashes where day < $1::date - ${KEEP_DAYS}`, [day]);
  }
}

/** The last 28 days of totals and the first day ever counted (null before the first visit). */
export async function visitsSummary(today: string): Promise<{ days: DayCount[]; firstDay: string | null }> {
  const pool = await db();
  const [days, first] = await Promise.all([
    pool.query<DayCount>(
      "select to_char(day, 'YYYY-MM-DD') as day, views, visitors from visits_daily where day >= $1::date order by day",
      [lastDays(today, 28)[0]],
    ),
    pool.query<{ first: string | null }>("select to_char(min(day), 'YYYY-MM-DD') as first from visits_daily"),
  ]);
  return { days: days.rows, firstDay: first.rows[0]?.first ?? null };
}
