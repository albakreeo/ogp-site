// Local stack for the admin end-to-end check: PGlite as Postgres and `next start` (after `npm run build`) with a
// throwaway admin login. Nothing leaves the machine; the database lives in memory and is gone after stop().
// The server runs on a copy of .next in a temp folder: saves in the test regenerate pages, and Next writes those
// into the build folder, so running on the real .next would leave test values in it for later checks.
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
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

function buildCopy() {
  const root = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ogp-e2e-"));
  // without .next/server/route-cache: pages rendered on demand by an earlier run (the no-database tests) would be
  // served instead of rendering against this stack's database
  const skip = [path.join(root, ".next", "cache"), path.join(root, ".next", "server", "route-cache")];
  fs.cpSync(path.join(root, ".next"), path.join(dir, ".next"), { recursive: true, filter: (src) => !skip.some((s) => src.startsWith(s)) });
  for (const f of ["next.config.mjs", "package.json"]) fs.copyFileSync(path.join(root, f), path.join(dir, f));
  // app/body.html is read at run time from the working directory
  for (const d of ["node_modules", "public", "app"]) fs.symlinkSync(path.join(root, d), path.join(dir, d));
  return dir;
}

/** `env` adds or replaces variables of the app (the e2e of image upload sets a Blob token). */
export async function startStack({ env: extra = {} } = {}) {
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
  // ROUTE_CACHE_MS and BLOG_REVALIDATE_S shorten the proxy's route table and the pages' refresh time for the test;
  // no Blob token unless the caller gives one, so image upload is off
  const env = {
    ...process.env,
    DATABASE_URL: url,
    POSTGRES_URL: "",
    ADMIN_USER: ADMIN.username,
    ADMIN_PASSWORD: ADMIN.password,
    RESEND_API_KEY: "",
    ROUTE_CACHE_MS: "500",
    BLOG_REVALIDATE_S: "2",
    BLOB_READ_WRITE_TOKEN: "",
    ...extra,
  };
  const dir = buildCopy();
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: dir, env, stdio: process.env.E2E_LOG ? "inherit" : "ignore" });
  const base = `http://localhost:${port}`;
  await waitFor(async () => (await fetch(`${base}/robots.txt`)).ok, "next start");
  return {
    base,
    sql: (text, values) => client.query(text, values),
    async stop() {
      app.kill();
      await client.end().catch(() => {});
      db.kill();
      await new Promise((r) => setTimeout(r, 300));
      // drop the links first, so removing the copy can never reach the real folders
      for (const d of ["node_modules", "public", "app"]) fs.unlinkSync(path.join(dir, d));
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}
