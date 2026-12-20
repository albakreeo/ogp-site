// The migration file for running by hand is the same SQL the site runs itself on first use.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { PAGES_SCHEMA } from "../lib/pages/schema.ts";

test("db/migrations/2026-12-20-pages.sql matches lib/pages/schema.ts and is additive only", () => {
  const file = fs.readFileSync(new URL("../db/migrations/2026-12-20-pages.sql", import.meta.url), "utf8");
  const sql = file.split("\n").filter((l) => !l.startsWith("--")).join("\n");
  assert.equal(sql.trim(), PAGES_SCHEMA.trim());
  assert.doesNotMatch(PAGES_SCHEMA, /\b(drop|alter|delete|truncate|update)\b/i);
  for (const stmt of PAGES_SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) assert.match(stmt, /if not exists/i, stmt.slice(0, 60));
});

test("db/migrations/2026-12-21-visits.sql matches lib/visits-schema.ts and is additive only", async () => {
  const { VISITS_SCHEMA } = await import("../lib/visits-schema.ts");
  const file = fs.readFileSync(new URL("../db/migrations/2026-12-21-visits.sql", import.meta.url), "utf8");
  const sql = file.split("\n").filter((l) => !l.startsWith("--")).join("\n");
  assert.equal(sql.trim(), VISITS_SCHEMA.trim());
  assert.doesNotMatch(VISITS_SCHEMA, /\b(drop|alter|delete|truncate|update)\b/i);
  for (const stmt of VISITS_SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) assert.match(stmt, /if not exists/i, stmt.slice(0, 60));
  assert.doesNotMatch(VISITS_SCHEMA, /\bip\b/i, "no column for the raw IP address");
});

test("the leads table gains the optional email column without touching existing rows", async () => {
  const db = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8");
  assert.match(db, /alter table leads add column if not exists email text;/);
});
