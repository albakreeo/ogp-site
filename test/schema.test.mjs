// The migration files for running by hand are the same SQL the site runs itself on first use.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { BLOG_SCHEMA } from "../lib/blog/schema.ts";
import { PAGES_SCHEMA } from "../lib/pages/schema.ts";

for (const [file, schema, from] of [
  ["2026-12-20-pages.sql", PAGES_SCHEMA, "lib/pages/schema.ts"],
  ["2026-12-20-blog.sql", BLOG_SCHEMA, "lib/blog/schema.ts"],
]) {
  test(`db/migrations/${file} matches ${from} and is additive only`, () => {
    const text = fs.readFileSync(new URL(`../db/migrations/${file}`, import.meta.url), "utf8");
    const sql = text.split("\n").filter((l) => !l.startsWith("--")).join("\n");
    assert.equal(sql.trim(), schema.trim());
    assert.doesNotMatch(schema, /\b(drop|alter|delete|truncate|update)\b/i);
    for (const stmt of schema.split(";").map((s) => s.trim()).filter(Boolean)) assert.match(stmt, /if not exists/i, stmt.slice(0, 60));
  });
}

test("the blog tables hold what the editor saves", () => {
  for (const table of ["authors", "author_translations", "blog_categories", "blog_category_translations", "posts", "post_translations"]) {
    assert.match(BLOG_SCHEMA, new RegExp(`create table if not exists ${table} \\(`), table);
  }
  for (const col of ["publish_at", "status", "cover_url", "toc", "related_service", "related_posts", "author_id", "category_id"]) assert.match(BLOG_SCHEMA, new RegExp(`\\b${col}\\b`), col);
  assert.match(BLOG_SCHEMA, /body jsonb not null/);
  assert.match(BLOG_SCHEMA, /check \(status in \('draft', 'published'\)\)/);
});
