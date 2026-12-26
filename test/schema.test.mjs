// The migration files for running by hand are the same SQL the site runs itself on first use.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { ARTICLES_SCHEMA, BLOG_SCHEMA } from "../lib/blog/schema.ts";
import { PAGES_CONTENT_SCHEMA, PAGES_OG_SCHEMA, PAGES_SCHEMA } from "../lib/pages/schema.ts";

for (const [file, schema, from] of [
  ["2026-12-20-pages.sql", PAGES_SCHEMA, "lib/pages/schema.ts"],
  ["2026-12-20-blog.sql", BLOG_SCHEMA, "lib/blog/schema.ts"],
  ["2026-12-22-page-og.sql", PAGES_OG_SCHEMA, "lib/pages/schema.ts (PAGES_OG_SCHEMA)"],
  ["2026-12-23-page-content.sql", PAGES_CONTENT_SCHEMA, "lib/pages/schema.ts (PAGES_CONTENT_SCHEMA)"],
  ["2026-12-26-blog-articles.sql", ARTICLES_SCHEMA, "lib/blog/schema.ts (ARTICLES_SCHEMA)"],
]) {
  test(`db/migrations/${file} matches ${from} and is additive only`, () => {
    const text = fs.readFileSync(new URL(`../db/migrations/${file}`, import.meta.url), "utf8");
    const sql = text.split("\n").filter((l) => !l.startsWith("--")).join("\n");
    assert.equal(sql.trim(), schema.trim());
    assert.doesNotMatch(schema, /\b(drop|delete|truncate|update|rename)\b/i);
    // only "create ... if not exists" and "alter table <t> add column if not exists <column> <type>", one change each
    for (const stmt of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
      const create = /^create (table|(unique )?index) if not exists /i.test(stmt);
      const addColumn = /^alter table [a-z_]+ add column if not exists [a-z_]+ [^,;]+$/i.test(stmt);
      assert.ok(create || addColumn, stmt.slice(0, 80));
    }
  });
}

test("the blog tables hold what the editor saves", () => {
  for (const table of ["authors", "author_translations", "blog_categories", "blog_category_translations", "posts", "post_translations"]) {
    assert.match(BLOG_SCHEMA, new RegExp(`create table if not exists ${table} \\(`), table);
  }
  for (const col of ["publish_at", "status", "cover_url", "toc", "related_service", "related_posts", "author_id", "category_id"]) assert.match(BLOG_SCHEMA, new RegExp(`\\b${col}\\b`), col);
  // added after the first release of the blog tables: new columns only, so an existing database keeps its rows
  assert.match(BLOG_SCHEMA, /alter table posts add column if not exists updated_on date;/);
  assert.match(BLOG_SCHEMA, /alter table post_translations add column if not exists summary text not null default '';/);
  // when the text of a language (or the cover) last changed: the post's date in that language; null = the post's last save
  assert.match(BLOG_SCHEMA, /alter table post_translations add column if not exists content_updated_at timestamptz;/);
  assert.match(BLOG_SCHEMA, /body jsonb not null/);
  assert.match(BLOG_SCHEMA, /check \(status in \('draft', 'published'\)\)/);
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

test("the social sharing columns are added to page_translations (nullable, existing rows kept), and the site adds them on first use", () => {
  for (const [col, type] of [["og_title", "text"], ["og_description", "text"], ["og_image", "text"], ["og_image_alt", "text"], ["og_image_width", "integer"], ["og_image_height", "integer"]]) {
    assert.match(PAGES_OG_SCHEMA, new RegExp(`alter table page_translations add column if not exists ${col} ${type};`), col);
  }
  assert.doesNotMatch(PAGES_OG_SCHEMA, /not null|default/i, "nullable: null is the fallback");
  const db = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8");
  assert.match(db, /PAGES_SCHEMA \+ PAGES_OG_SCHEMA/, "run after the table exists");
});

test("the page content column is added to page_translations (nullable jsonb, existing rows kept), after the sharing columns", () => {
  assert.equal(PAGES_CONTENT_SCHEMA.trim(), "alter table page_translations add column if not exists content jsonb;");
  const db = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8");
  assert.match(db, /PAGES_SCHEMA \+ PAGES_OG_SCHEMA \+ PAGES_CONTENT_SCHEMA/);
  const store = fs.readFileSync(new URL("../lib/pages/store.ts", import.meta.url), "utf8");
  assert.match(store, /content = excluded\.content/, "a save writes it");
  assert.match(store, /og_image_height, content,/, "the public read selects it");
});

test("each language of an article gets settings of its own: new nullable columns on post_translations, added after the blog tables", () => {
  const cols = ["status", "publish_at", "category_id", "author_id", "cover_url", "toc", "related_service", "related_posts", "updated_on", "saved_at"];
  for (const col of cols) assert.match(ARTICLES_SCHEMA, new RegExp(`alter table post_translations add column if not exists ${col} `), col);
  assert.equal(ARTICLES_SCHEMA.match(/;/g).length, cols.length, "nothing else");
  assert.doesNotMatch(ARTICLES_SCHEMA, /not null|default/i, "nullable: null = never saved on its own, the shared value in posts applies");
  const db = fs.readFileSync(new URL("../lib/db.ts", import.meta.url), "utf8");
  assert.match(db, /BLOG_SCHEMA \+ ARTICLES_SCHEMA/);
});
