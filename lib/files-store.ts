// robots.txt and llms.txt in site_settings (see lib/files.ts for the defaults and checks). Server only.
import { db, isDbConfigured } from "./db";
import { DEFAULT_LLMS, LLMS_KEY, ROBOTS_KEY, defaultRobots } from "./files";
import { SITE_URL } from "./seo";

export type FileKey = typeof ROBOTS_KEY | typeof LLMS_KEY;

export const defaultFile = (key: FileKey) => (key === ROBOTS_KEY ? defaultRobots(SITE_URL) : DEFAULT_LLMS);

/**
 * The stored text of a file and when it was saved; null = the default. A database error is thrown on purpose: the
 * route then keeps serving its last good copy instead of quietly going back to the default.
 */
export async function readFile(key: FileKey): Promise<{ text: string | null; updatedAt: string | null }> {
  if (!isDbConfigured) return { text: null, updatedAt: null };
  const pool = await db();
  const { rows } = await pool.query<{ value: string; updated_at: Date }>("select value, updated_at from site_settings where key = $1", [key]);
  return rows[0] ? { text: rows[0].value, updatedAt: rows[0].updated_at.toISOString() } : { text: null, updatedAt: null };
}

/** What the site serves: the stored text, else the default. */
export async function servedFile(key: FileKey): Promise<string> {
  return (await readFile(key)).text ?? defaultFile(key);
}

/** Store a checked text; null, or the default text itself, removes the row so the default applies again. */
export async function writeFile(key: FileKey, text: string | null): Promise<void> {
  const pool = await db();
  if (text === null || text === defaultFile(key)) {
    await pool.query("delete from site_settings where key = $1", [key]);
    return;
  }
  await pool.query(
    `insert into site_settings (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, text],
  );
}

/** The response of /robots.txt and /llms.txt. */
export const textResponse = (text: string) => new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
