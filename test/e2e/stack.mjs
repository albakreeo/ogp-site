// Local stack for the admin end-to-end check: PGlite as Postgres and `next start` (after `npm run build`) with a
// throwaway admin login. Nothing leaves the machine; the database lives in memory and is gone after stop().
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import pg from "pg";

export const ADMIN = { username: "admin", password: "e2e-local-only" };

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

async function waitFor(check, what) {
  for (let i = 0; i < 150; i++) {
    try {
      if (await check()) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${what} did not start`);
}

export async function startStack() {
  const pgPort = await freePort();
  const port = await freePort();
  const db = spawn(process.execPath, ["node_modules/@electric-sql/pglite-socket/dist/scripts/server.js", "-d", "memory://", "-p", String(pgPort), "-m", "20"], { stdio: "ignore" });
  const url = `postgresql://postgres:postgres@127.0.0.1:${pgPort}/postgres`;
  let client;
  await waitFor(async () => {
    // a pg.Client cannot be reused after a failed connect, so each try gets a new one
    const c = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
    await c.connect().catch((err) => (c.end().catch(() => {}), Promise.reject(err)));
    client = c;
    return true;
  }, "PGlite");
  const env = { ...process.env, DATABASE_URL: url, POSTGRES_URL: "", ADMIN_USER: ADMIN.username, ADMIN_PASSWORD: ADMIN.password, RESEND_API_KEY: "", ROUTE_CACHE_MS: "500" };
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env, stdio: process.env.E2E_LOG ? "inherit" : "ignore" });
  const base = `http://localhost:${port}`;
  await waitFor(async () => (await fetch(`${base}/robots.txt`)).ok, "next start");
  return {
    base,
    sql: (text, values) => client.query(text, values),
    async stop() {
      app.kill();
      await client.end().catch(() => {});
      db.kill();
    },
  };
}
